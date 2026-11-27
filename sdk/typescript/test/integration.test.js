import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, access, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawn } from 'node:child_process';

test('authentication preflights cache and prevents concurrent issuance', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'sdk-auth-test-'));
  const tokenFile = join(directory, 'token.json');
  const marker = join(directory, 'requests');
  const mock = join(directory, 'mock.mjs');
  await writeFile(mock, `
    import { appendFile } from 'node:fs/promises';
    globalThis.fetch = async () => {
      await appendFile(process.env.TEST_MARKER, 'request\\n');
      await new Promise(resolve => setTimeout(resolve, 300));
      return new Response(JSON.stringify({status:true,result:{access_token:{token:'issued'}}}), {status:200});
    };
  `);
  const example = resolve('examples/integration.mjs');
  const environment = { ...process.env, SMARTLOMBARD_TOKEN_FILE: tokenFile, SMARTLOMBARD_ACCOUNT_ID: '1',
    SMARTLOMBARD_SECRET_KEY: 'test-secret', SMARTLOMBARD_ACCESS_TOKEN: '', TEST_MARKER: marker };
  function run(env = environment) {
    return new Promise((resolveRun, reject) => {
      const child = spawn(process.execPath, ['--import', mock, example, '--authenticate'], { env });
      let error = '';
      child.stderr.on('data', chunk => { error += chunk; });
      child.on('error', reject);
      child.on('close', code => resolveRun({ code, error }));
    });
  }
  const blocked = join(directory, 'regular-file');
  await writeFile(blocked, 'file');
  const missing = await run({ ...environment, SMARTLOMBARD_TOKEN_FILE: join(blocked, 'token') });
  assert.notEqual(missing.code, 0);
  await assert.rejects(access(marker));
  const results = await Promise.all([run(), run()]);
  assert.deepEqual(results.map(result => result.code).sort(), [0, 1]);
  assert.equal(await readFile(marker, 'utf8'), 'request\n');
  assert.equal(JSON.parse(await readFile(tokenFile, 'utf8')).token, 'issued');
  assert.deepEqual(await readdir(directory).then(files => files.filter(name => name.endsWith('.lock') || name.endsWith('.tmp'))), []);
});

test('type-only checker rejects executable code in coverage-excluded file', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'sdk-type-test-'));
  const source = join(directory, 'types.ts');
  const checker = resolve('tools/check-types.mjs');
  await writeFile(source, 'export type Example = string;\nexport function untested() { return 42; }\n');
  const result = await new Promise((resolveResult, reject) => {
    const child = spawn(process.execPath, [checker, source]);
    child.on('error', reject);
    child.on('close', resolveResult);
  });
  assert.notEqual(result, 0);
});

test('check-error succeeds only for an HTTP 412 with validation details', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'sdk-validation-test-'));
  const mock = join(directory, 'mock.mjs');
  await writeFile(mock, `
    globalThis.fetch = async (url) => {
      if (new URL(url).searchParams.get('open_date_begin') !== 'not-a-date') throw new Error('unexpected query');
      return new Response(process.env.TEST_BODY, { status: Number(process.env.TEST_STATUS) });
    };
  `);
  const example = resolve('examples/integration.mjs');
  const cases = [
    { status: 412, body: { error: 'invalid date' }, success: true },
    { status: 401, body: { status: false, http_code: 412, error: 'invalid token' }, success: false },
    { status: 503, body: { error: 'unavailable' }, success: false },
    { status: 200, body: { status: false, http_code: 412, error: 'invalid date' }, success: false },
    { status: 412, body: { status: false }, success: false },
    { status: 412, body: { status: false, error: null }, success: false },
    { status: 200, body: { status: true }, success: false },
  ];
  for (const entry of cases) {
    const environment = { ...process.env, SMARTLOMBARD_ACCESS_TOKEN: 'fixture-token', EXCHANGE_URL: '',
      TEST_STATUS: String(entry.status), TEST_BODY: JSON.stringify(entry.body) };
    const result = await new Promise((resolveResult, reject) => {
      const child = spawn(process.execPath, ['--import', mock, example, 'check-error'], { env: environment });
      let stderr = '';
      child.stderr.on('data', chunk => { stderr += chunk; });
      child.on('error', reject);
      child.on('close', code => resolveResult({ code, stderr }));
    });
    assert.equal(result.code === 0, entry.success, `HTTP ${entry.status}: ${result.stderr}`);
    if (entry.success) assert.match(result.stderr, /invalid date/);
  }
});

test('client search prints an empty list for an empty response and propagates other errors', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'sdk-search-test-'));
  const mock = join(directory, 'mock.mjs');
  await writeFile(mock, `
    globalThis.fetch = async () => new Response(
      process.env.TEST_STATUS === '204' ? null : process.env.TEST_BODY,
      { status: Number(process.env.TEST_STATUS) },
    );
  `);
  const example = resolve('examples/integration.mjs');
  for (const entry of [
    { status: 204, body: null, output: [] },
    { status: 200, body: { status: false, http_code: 204 }, output: [] },
    { status: 200, body: { status: false, http_code: '204' }, output: [] },
    { status: 200, body: { status: true, result: { clients_natural_persons: [{ id: 42 }] } }, output: [{ id: 42 }] },
    { status: 200, body: { status: false, http_code: 412, error: 'invalid' } },
    { status: 503, body: { status: false, http_code: 204, error: 'unavailable' } },
  ]) {
    const env = { ...process.env, SMARTLOMBARD_ACCESS_TOKEN: 'fixture-token', EXCHANGE_URL: '',
      TEST_STATUS: String(entry.status), TEST_BODY: JSON.stringify(entry.body) };
    const result = await new Promise((resolveResult, reject) => {
      const child = spawn(process.execPath, ['--import', mock, example, 'search-client', 'name'], { env });
      let stdout = '';
      let stderr = '';
      child.stdout.on('data', chunk => { stdout += chunk; });
      child.stderr.on('data', chunk => { stderr += chunk; });
      child.on('error', reject);
      child.on('close', code => resolveResult({ code, stdout, stderr }));
    });
    if (entry.output) {
      assert.equal(result.code, 0, result.stderr);
      assert.deepEqual(JSON.parse(result.stdout), entry.output);
    } else {
      assert.notEqual(result.code, 0);
      assert.equal(result.stdout, '');
    }
  }
});
