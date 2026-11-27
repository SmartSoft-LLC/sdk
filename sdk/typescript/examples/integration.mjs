import { link, mkdir, open, readFile, unlink } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { Client, ApiException, ApiServer } from '../dist/index.js';

const [command, ...args] = process.argv.slice(2);
const tokenFile = process.env.SMARTLOMBARD_TOKEN_FILE ?? join(homedir(), '.config', 'smartlombard', 'token.json');
const usage = `Usage:
  node examples/integration.mjs --authenticate
  node examples/integration.mjs export-tickets
  node examples/integration.mjs search-client <full name>
  node examples/integration.mjs get-ticket <id>
  node examples/integration.mjs check-error`;

let nextRequestAt = 0;
async function rateLimitedFetch(input, init) {
  const wait = nextRequestAt - Date.now();
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
  nextRequestAt = Date.now() + 800;
  return fetch(input, init);
}

async function readToken() {
  if (command !== '--authenticate' && process.env.SMARTLOMBARD_ACCESS_TOKEN) return process.env.SMARTLOMBARD_ACCESS_TOKEN;
  if (command !== '--authenticate') {
    try {
      const cached = JSON.parse(await readFile(tokenFile, 'utf8'));
      if (typeof cached.token === 'string' && cached.token) return cached.token;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    throw new Error(`Set SMARTLOMBARD_ACCESS_TOKEN, create ${tokenFile}, or use --authenticate explicitly.`);
  }
  if (process.env.SMARTLOMBARD_ACCESS_TOKEN) throw new Error('A token is already set in SMARTLOMBARD_ACCESS_TOKEN; remove it before explicit authentication.');
  const accountId = Number(process.env.SMARTLOMBARD_ACCOUNT_ID);
  const secretKey = process.env.SMARTLOMBARD_SECRET_KEY;
  if (!Number.isSafeInteger(accountId) || accountId < 1 || !secretKey) {
    throw new Error('Set SMARTLOMBARD_ACCOUNT_ID and SMARTLOMBARD_SECRET_KEY to authenticate.');
  }
  await mkdir(dirname(tokenFile), { recursive: true, mode: 0o700 });
  const temporary = `${tokenFile}.${process.pid}.${randomBytes(6).toString('hex')}.tmp`;
  const lock = `${tokenFile}.lock`;
  let handle;
  let locked = false;
  try {
    handle = await open(temporary, 'wx', 0o600);
    try {
      await link(temporary, lock);
      locked = true;
    } catch (error) {
      if (error.code === 'EEXIST') throw new Error(`Authentication lock exists at ${lock}; check the other process before removing it.`);
      throw error;
    }
    try {
      await open(tokenFile, 'r').then((existing) => existing.close());
      throw new Error(`A token cache already exists at ${tokenFile}; remove it before explicit authentication.`);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    const client = new Client({ fetch: rateLimitedFetch, baseUrls: exchangeBaseUrls() });
    const token = await client.authenticate(accountId, secretKey);
    await handle.writeFile(`${JSON.stringify({ token: token.token, expiration_time: token.expirationTime })}\n`, 'utf8');
    await handle.sync();
    await handle.close();
    handle = undefined;
    await link(temporary, tokenFile);
    console.log(`Token saved to ${tokenFile}; it was not printed.`);
    return token.token;
  } finally {
    await handle?.close();
    if (locked) await unlink(lock);
    await unlink(temporary).catch(() => {});
  }
}

function exchangeBaseUrls() {
  return process.env.EXCHANGE_URL ? { [ApiServer.Exchange]: process.env.EXCHANGE_URL } : {};
}

function printApiError(error) {
  if (error instanceof ApiException) {
    console.error(JSON.stringify(error.response.data.error ?? error.response.data, null, 2));
    return;
  }
  console.error(error.message);
}

async function main() {
  if (!command || command === '--help' || command === '-h') {
    console.log(usage);
    return;
  }
  if (command === '--authenticate') {
    await readToken();
    return;
  }
  if (!['export-tickets', 'search-client', 'get-ticket', 'check-error'].includes(command)) {
    throw new Error(usage);
  }
  const token = await readToken();
  const client = new Client({ accessToken: token, fetch: rateLimitedFetch, baseUrls: exchangeBaseUrls() });
  if (command === 'export-tickets') {
    for await (const ticket of client.pawnTickets.iterateListPages({ query: { limit: 100 } })) {
      process.stdout.write(`${JSON.stringify(ticket)}\n`);
    }
  } else if (command === 'search-client') {
    const fullName = args.join(' ').trim();
    if (!fullName) throw new Error('Usage: integration.mjs search-client <full name>');
    try {
      const response = await client.naturalPersons.list({ query: { full_name: fullName, limit: 20 } });
      console.log(JSON.stringify(response.result?.clients_natural_persons ?? [], null, 2));
    } catch (error) {
      const response = error instanceof ApiException ? error.response : null;
      if (response?.response.status !== 200 || response.data.status !== false ||
          (response.data.http_code !== 204 && response.data.http_code !== '204')) throw error;
      console.log('[]');
    }
  } else if (command === 'get-ticket') {
    const [id] = args;
    if (!id) throw new Error('Usage: integration.mjs get-ticket <id>');
    try {
      console.log(JSON.stringify((await client.pawnTickets.get(id)).result, null, 2));
    } catch (error) {
      if (!(error instanceof ApiException)) throw error;
      printApiError(error);
      process.exitCode = 1;
    }
  } else if (command === 'check-error') {
    try {
      await client.pawnTickets.list({ query: { open_date_begin: 'not-a-date', limit: 1 } });
      throw new Error('The API accepted an invalid date; no validation error was returned.');
    } catch (error) {
      if (!(error instanceof ApiException) || error.response.response.status !== 412 || error.response.data.error == null) throw error;
      printApiError(error);
    }
  }
}

main().catch((error) => {
  printApiError(error);
  process.exitCode = 1;
});
