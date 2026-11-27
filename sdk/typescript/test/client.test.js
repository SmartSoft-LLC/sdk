import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { Client, ApiException, ApiServer, UnexpectedResponseException } from '../dist/index.js';

const fixtureUrl = new URL('../../../tests/fixtures/contract.json', import.meta.url);
const fixtures = JSON.parse(await readFile(fixtureUrl, 'utf8'));
const jsonResponse = (body, status = 200, headers = {}) => new Response(status === 204 ? null : body, { status, headers: { 'content-type': 'application/json', ...headers } });

for (const fixture of fixtures) {
  test(`shared contract: ${fixture.name}`, async () => {
    const calls = [];
    const rawResponse = jsonResponse(fixture.response.body, fixture.response.status, fixture.response.headers);
    const client = new Client({ accessToken: 'fixture-access-token', fetch: async (url, init) => {
      calls.push({ url: String(url), init });
      return rawResponse;
    }});
    const request = fixture.request;
    const expected = fixture.expected;
    let result;
    let failure;
    try {
      result = request.operation === 'authenticate'
        ? await client.authenticate(request.body.account_id, request.body.secret_key)
        : await client.request(request.method, request.path, request.query ?? {}, request.body);
    } catch (error) { failure = error; }
    if (expected.outcome === 'success') {
      assert.equal(failure, undefined);
      if (request.operation === 'authenticate') {
        assert.equal(result.token, expected.token);
        assert.equal(result.expirationTime, expected.expiration_time);
      } else {
        assert.equal(result.response, rawResponse);
        if ('result_decimal_id' in expected) {
          assert.equal(String(result.result.id), expected.result_decimal_id);
        } else {
          assert.deepEqual(result.result, expected.result);
        }
        assert.deepEqual(result.metadata, Array.isArray(expected.metadata) ? {} : expected.metadata);
        if ('response_data' in expected) assert.deepEqual(result.data, Array.isArray(expected.response_data) ? {} : expected.response_data);
      }
    } else {
      assert.ok(failure instanceof (expected.outcome === 'api_error' ? ApiException : UnexpectedResponseException));
      assert.equal(failure.code, expected.exception_code);
      if (failure instanceof ApiException) {
        assert.deepEqual(failure.response.data, expected.response_data);
        assert.equal(failure.response.response, rawResponse);
      } else {
        assert.equal(failure.response, rawResponse);
        assert.equal(failure.cause !== undefined, expected.has_previous_exception);
      }
    }
    assert.equal(rawResponse.status, expected.response_status);
    if (expected.response_header) assert.equal(rawResponse.headers.get(expected.response_header.name), expected.response_header.value);
    assert.equal(calls.length, 1);
    const wire = calls[0];
    assert.equal(wire.init.method, expected.request.method);
    assert.equal(wire.url, expected.request.uri);
    assert.equal(wire.init.headers.get('authorization') ?? '', expected.request.authorization);
    assert.equal(wire.init.redirect, 'manual');
    if ('json_body' in expected.request) {
      assert.deepEqual(JSON.parse(wire.init.body), expected.request.json_body);
      assert.equal(wire.init.headers.get('content-type'), 'application/json');
    }
    if (expected.request.content_type_prefix) {
      const contentType = wire.init.headers.get('content-type');
      assert.ok(contentType.startsWith(expected.request.content_type_prefix));
      const boundary = contentType.split('boundary=')[1];
      for (const [key, value] of Object.entries(expected.request.multipart_fields)) {
        assert.ok(wire.init.body.includes(`name="${key}"\r\n\r\n${value}\r\n`));
      }
      assert.ok(wire.init.body.endsWith(`--${boundary}--\r\n`));
    }
  });
}

test('all 84 category methods and authenticate match upstream method, route, server, auth and body', async () => {
  const mappings = JSON.parse(await readFile(new URL('../../../spec/operations.json', import.meta.url), 'utf8'));
  const resolver = new URL('../../../tools/generate/contract.py', import.meta.url);
  const spec = JSON.parse(execFileSync('python3', [resolver.pathname], { encoding: 'utf8' }));
  for (const operation of mappings) {
    const upstream = spec.paths[operation.path][operation.method.toLowerCase()];
    const expectedServer = upstream.servers?.[0]?.url ?? spec.servers?.[0]?.url;
    const serverBase = new URL(expectedServer);
    const ids = [...operation.path.matchAll(/\{([^}]+)\}/g)].map((_, i) => String(i + 11));
    const routePath = operation.path.replace(/\{[^}]+\}/g, () => String(ids.shift()));
    const basePath = serverBase.pathname.replace(/\/+$/, '');
    let captured;
    const client = new Client({ accessToken: 'test-token', fetch: async (url, init) => { captured = { url: String(url), init }; return jsonResponse(operation.category === 'auth' ? '{"status":true,"http_code":200,"result":{"access_token":{"token":"x"}}}' : '{"status":true,"http_code":200,"result":{}}'); } });
    if (operation.category === 'auth') {
      await client.authenticate(123, 'secret');
      assert.ok(captured.init.headers.get('content-type').startsWith('multipart/form-data; boundary='));
    } else {
      const resource = client[operation.category.replace(/_([a-z])/g, (_, c) => c.toUpperCase())];
      const method = operation.action.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
      assert.equal(typeof resource?.[method], 'function', `${operation.category}.${method}`);
      const pathIds = [...operation.path.matchAll(/\{([^}]+)\}/g)].map((_, i) => String(i + 11));
      if (operation.query_argument) pathIds.push('17');
      const hasBody = Object.hasOwn(upstream, 'requestBody');
      const options = { query: { fixture: 'a b' } };
      const args = hasBody ? [...pathIds, { test: 'value' }, options] : [...pathIds, options];
      await resource[method](...args);
      if (operation.query_argument) assert.equal(new URL(captured.url).searchParams.get(operation.query_argument), '17');
      if (hasBody) {
        assert.equal(captured.init.headers.get('content-type'), 'application/json');
        assert.equal(captured.init.body, '{"test":"value"}');
      } else assert.equal(captured.init.body, undefined);
      // Generated methods also accept omitted options and an empty options object.
      const required = hasBody ? [...pathIds, { test: 'value' }] : pathIds;
      await resource[method](...required);
      await resource[method](...required, {});
    }
    assert.equal(new URL(captured.url).pathname, `${basePath}${routePath}`);
    assert.equal(captured.init.method, operation.method);
    assert.equal(new URL(captured.url).hostname, serverBase.hostname);
    assert.equal(Boolean(captured.init.headers.get('authorization')), Boolean(upstream.security?.length ?? spec.security?.length));
  }
});

test('query encoding, path escaping and token preservation', async () => {
  const calls = [];
  const client = new Client({ accessToken: 'old-token', fetch: async (url, init) => { calls.push({ url: String(url), init }); return jsonResponse('{"status":true,"http_code":200,"result":[]}'); } });
  await client.pawnTickets.list({ query: { page: 2, filter: { active: true, ignored: null } } });
  assert.match(calls[0].url, /page=2&filter%5Bactive%5D=1$/);
  await client.pawnTickets.list({ query: { "filter'": "!'()*" } });
  assert.match(calls[1].url, /filter%27=%21%27%28%29%2A$/);
  await client.pawnTickets.get('abc/def');
  assert.match(calls[2].url, /pawn_tickets\/abc%2Fdef$/);
  const failedAuth = new Client({ accessToken: 'preserved', fetch: async () => jsonResponse('{"status":false,"http_code":401}', 200) });
  await assert.rejects(failedAuth.authenticate(1, 'bad'), ApiException);
  await assert.rejects(failedAuth.pawnTickets.list(), ApiException);
  const malformed = new Client({ accessToken: 'x', fetch: async () => jsonResponse('[]') });
  await assert.rejects(malformed.pawnTickets.list(), UnexpectedResponseException);
});

test('large integer precision, 204 and invalid base URLs', async () => {
  const client = new Client({ accessToken: 'x', fetch: async () => jsonResponse('{"status":true,"http_code":200,"result":{"id":9007199254740993,"negative":-9007199254740993,"decimal":9007199254740993.5,"text":"9007199254740993"}}') });
  const large = (await client.pawnTickets.list()).result;
  assert.equal(large.id, '9007199254740993');
  assert.equal(large.negative, '-9007199254740993');
  assert.equal(large.decimal, 9007199254740993.5);
  assert.equal(large.text, '9007199254740993');
  const empty = new Client({ accessToken: 'x', fetch: async () => new Response(null, { status: 204 }) });
  assert.deepEqual((await empty.pawnTickets.list()).data, {});
  assert.equal((await empty.pawnTickets.list()).result, null);
  const missingResult = new Client({ accessToken: 'x', fetch: async () => jsonResponse('{"status":true}') });
  assert.equal((await missingResult.pawnTickets.list()).result, null);
  assert.throws(() => new Client({ baseUrls: { [ApiServer.Exchange]: 'http://example.com' } }), TypeError);
  assert.throws(() => new Client({ baseUrls: { [ApiServer.Exchange]: 'https://example.com?' } }), TypeError);
  assert.throws(() => new Client({ baseUrls: { [ApiServer.Exchange]: 'https://example.com#' } }), TypeError);
  assert.throws(() => new Client({ baseUrls: { unknown: 'https://example.com' } }), TypeError);
  assert.throws(() => new Client({ accessToken: '' }), TypeError);
  await assert.rejects(new Client({ accessToken: 'x', fetch: async () => jsonResponse('{"status":false,"http_code":"412"}', 200) }).pawnTickets.list(), ApiException);
  const malformedHttp = new Client({ accessToken: 'x', fetch: async () => jsonResponse('{"error":true}', 403) });
  await assert.rejects(malformedHttp.pawnTickets.list(), error => error instanceof ApiException && error.code === 403);
  assert.throws(() => new Client({ accessToken: 'x' }).pawnTickets.get(9007199254740992), TypeError);
});

test('page iterator follows next-page headers lazily and rejects non-advancing links', async () => {
  const calls = [];
  const client = new Client({ accessToken: 'x', fetch: async (url) => {
    const page = Number(new URL(String(url)).searchParams.get('page'));
    calls.push(page);
    return jsonResponse(JSON.stringify({ status: true, result: { pawn_tickets: [{ id: page }] } }), 200,
      page === 1 ? { 'Pagination-NextPage': '3' } : {});
  } });
  const iterator = client.pawnTickets.iterateListPages({ query: { limit: 1 } });
  assert.deepEqual(calls, []);
  assert.deepEqual(await iterator.next(), { value: { id: 1 }, done: false });
  assert.deepEqual(await iterator.next(), { value: { id: 3 }, done: false });
  await iterator.return();
  assert.deepEqual(calls, [1, 3]);

  const repeated = new Client({ accessToken: 'x', fetch: async () => jsonResponse('{"status":true,"result":{"pawn_tickets":[{"id":1}]}}', 200, { 'Pagination-NextPage': '1' }) });
  await assert.rejects(async () => { for await (const _item of repeated.pawnTickets.iterateListPages({ query: { limit: 1 } })) {} }, /non-advancing/);

  let lastPageCalls = 0;
  const lastPage = new Client({ accessToken: 'x', fetch: async () => {
    lastPageCalls++;
    return jsonResponse('{"status":true,"result":{"pawn_tickets":[{"id":8}]}}');
  } });
  const lastItems = [];
  for await (const ticket of lastPage.pawnTickets.iterateListPages()) lastItems.push(ticket);
  assert.deepEqual(lastItems, [{ id: 8 }]);
  assert.equal(lastPageCalls, 1);
  const fullWithoutNext = new Client({ accessToken: 'x', fetch: async () => jsonResponse('{"status":true,"result":{"pawn_tickets":[{"id":8}]},"metadata":{"pagination":{"count_pages":5}}}') });
  const fullItems = [];
  for await (const ticket of fullWithoutNext.pawnTickets.iterateListPages({ query: { limit: 1 } })) fullItems.push(ticket);
  assert.deepEqual(fullItems, [{ id: 8 }]);
  const zeroNext = new Client({ accessToken: 'x', fetch: async () => jsonResponse('{"status":true,"result":{"pawn_tickets":[{"id":1}]}}', 200, { 'Pagination-NextPage': '0' }) });
  await assert.rejects(async () => { for await (const _item of zeroNext.pawnTickets.iterateListPages({ query: { limit: 1 } })) {} }, /malformed next page/);
  await assert.rejects(async () => {
    for await (const _item of lastPage.pawnTickets.iterateListPages({ query: { limit: 101 } })) {}
  }, /1 to 100/);

  const repeatedOffset = new Client({ accessToken: 'x', fetch: async () => jsonResponse('{"status":true,"result":{"goods":[{"id":8}]}}') });
  await assert.rejects(async () => {
    for await (const _item of repeatedOffset.goods.iterateListPages({ query: { offset: 0, limit: 1 } })) {}
  }, /repeated page/);
});

test('image upload helper sends the binary Blob as multipart form data', async () => {
  let captured;
  const client = new Client({ accessToken: 'x', fetch: async (_url, init) => {
    captured = init;
    return jsonResponse('{"status":true,"result":{}}');
  } });
  await client.images.uploadFile(new Blob(['image-bytes']), 'ticket.png', { query: { type: 'pawn_good', object_id: 12 } });
  assert.equal(captured.body instanceof FormData, true);
  assert.equal(captured.headers.get('content-type'), null);
  assert.equal(captured.body.get('file').name, 'ticket.png');
  assert.equal(captured.body.get('file').type, 'image/png');
  assert.equal(await captured.body.get('file').text(), 'image-bytes');
  assert.equal(captured.body.get('type'), null);
  await client.images.uploadFile(new Blob(['webp-bytes']), 'ticket.WEBP', { query: { type: 'pawn_good', object_id: 12 } });
  assert.equal(captured.body.get('file').type, 'image/webp');
  await assert.rejects(client.images.uploadFile(new Blob(['text']), 'notes.txt', { query: { type: 'pawn_good', object_id: 12 } }), /MIME type or a recognized filename/);
});

test('network failures are propagated without retry', async () => {
  const error = new Error('connection failed');
  let requests = 0;
  const client = new Client({ accessToken: 'token', fetch: async () => { requests++; throw error; } });
  await assert.rejects(client.pawnTickets.list(), (actual) => actual === error);
  assert.equal(requests, 1);
});

test('timeout and caller cancellation reach the transport', async () => {
  let calls = 0;
  const fetch = async (_url, init) => {
    calls++;
    return new Promise((_resolve, reject) => {
      if (init.signal.aborted) reject(init.signal.reason);
      else init.signal.addEventListener('abort', () => reject(init.signal.reason), { once: true });
    });
  };
  await assert.rejects(new Client({ accessToken: 'token', fetch, timeoutMs: 5 }).pawnTickets.list(), { name: 'TimeoutError' });
  const controller = new AbortController();
  const reason = new Error('caller cancelled');
  controller.abort(reason);
  await assert.rejects(new Client({ accessToken: 'token', fetch }).pawnTickets.list({ signal: controller.signal }), error => error === reason);
  assert.equal(calls, 2);
});

test('unsafe paths, invalid servers and absent tokens never send requests', async () => {
  let calls = 0;
  const fetch = async () => { calls++; return jsonResponse('{}'); };
  const client = new Client({ accessToken: 'token', fetch });
  for (const path of ['https://evil.test/', '//evil.test/', '/a?b', '/a#b', '/a\\b', '/a/../b', '/a/%2e%2e/b', '/a b']) {
    await assert.rejects(client.request('GET', path), TypeError);
  }
  await assert.rejects(client.request('GET', '/items', {}, undefined, 'https://evil.test/'), TypeError);
  client.setAccessToken(null);
  await assert.rejects(client.pawnTickets.list(), /access token/);
  assert.equal(calls, 0);
});

test('malformed authentication preserves the previous token', async () => {
  const calls = [];
  const client = new Client({ accessToken: 'original', fetch: async (_url, init) => {
    calls.push(init);
    return jsonResponse(calls.length === 1 ? '{"result":{"access_token":{"token":"bad token"}}}' : '{}');
  }});
  await assert.rejects(client.authenticate(1, 'secret'), error => error instanceof UnexpectedResponseException && error.cause instanceof TypeError);
  await client.pawnTickets.list();
  assert.equal(calls[0].headers.has('authorization'), false);
  assert.equal(calls[1].headers.get('authorization'), 'Bearer original');
  assert.equal(calls.length, 2);
});

test('API numeric codes follow the same rules as other SDKs', async () => {
  for (const code of ['412', '4.12e2', ' 412.9 ']) {
    const client = new Client({ accessToken: 'token', fetch: async () => jsonResponse(JSON.stringify({ status: true, http_code: code })) });
    await assert.rejects(client.pawnTickets.list(), error => error instanceof ApiException && error.code === 412);
  }
  const client = new Client({ accessToken: 'token', fetch: async () => jsonResponse('{"status":true,"http_code":"oops"}') });
  assert.deepEqual((await client.pawnTickets.list()).data, { status: true, http_code: 'oops' });
});


test('every list iterator uses its documented result collection', async () => {
  const collections = {
    accounts: 'accounts', categories: 'categories', elementaryOperations: 'operations',
    goods: 'goods', legalPersons: 'clients_legal_persons', metals: 'metals',
    naturalPersons: 'clients_natural_persons', operations: 'operations',
    pawnGoods: 'pawn_goods', pawnTickets: 'pawn_tickets', tariffs: 'tariffs',
    workplaces: 'workplaces',
  };
  for (const [resource, collection] of Object.entries(collections)) {
    const client = new Client({ accessToken: 'token', fetch: async () =>
      jsonResponse(JSON.stringify({ result: { [collection]: [{ id: 1 }] } })) });
    const items = [];
    for await (const item of client[resource].iterateListPages()) items.push(item);
    assert.deepEqual(items, [{ id: 1 }], resource);
  }
});

test('pagination validates positions, envelopes, entries, offsets and next links', async () => {
  const collect = async (client, options = {}) => {
    const items = [];
    for await (const item of client.pawnTickets.iterateListPages(options)) items.push(item);
    return items;
  };
  const client = body => new Client({ accessToken: 'x', fetch: async () => jsonResponse(body) });
  for (const query of [{ page: 0 }, { page: -1 }, { page: 1.5 }, { page: 'bad' }, { page: true }, { page: [1] }, { page: { value: 1 } }, { page: '1e0' }]) {
    await assert.rejects(collect(client('{}'), { query }), /position is invalid/);
  }
  for (const limit of [true, [1], { value: 1 }, '1e0']) {
    await assert.rejects(collect(client('{}'), { query: { limit } }), /Pagination limit/);
  }
  assert.deepEqual(await collect(client('{"result":{"pawn_tickets":[]}}'), { query: { page: '1', limit: '20' } }), []);
  for (const body of ['{}', '{"result":null}', '{"result":{"pawn_tickets":null}}']) {
    await assert.rejects(collect(client(body)), /contain an array/);
  }
  assert.deepEqual(await collect(client('{"result":{"pawn_tickets":[]}}')), []);
  for (const value of [null, [], 42]) {
    await assert.rejects(collect(client(JSON.stringify({ result: { pawn_tickets: [value] } }))), /entries to be objects/);
  }
  const partiallyInvalid = client('{"result":{"pawn_tickets":[{"id":1},42]}}').pawnTickets.iterateListPages();
  await assert.rejects(partiallyInvalid.next(), /entries to be objects/);
  const calls = [];
  const metadata = new Client({ accessToken: 'x', fetch: async url => {
    const page = Number(new URL(url).searchParams.get('page'));
    calls.push(page);
    return jsonResponse(JSON.stringify({ result: { pawn_tickets: [{ id: page }] }, metadata: { pagination: { next_page: page === 1 ? 2 : null } } }));
  } });
  assert.deepEqual(await collect(metadata), [{ id: 1 }]);
  assert.deepEqual(calls, [1]);
  for (const next of ['1x', '-1', '1.5', '9007199254740992']) {
    const bad = new Client({ accessToken: 'x', fetch: async () => jsonResponse('{"result":{"pawn_tickets":[{}]}}', 200, { 'Pagination-NextPage': next }) });
    await assert.rejects(collect(bad), /malformed next page/);
  }
  const offsets = [];
  const goods = new Client({ accessToken: 'x', fetch: async url => {
    const offset = Number(new URL(url).searchParams.get('offset'));
    offsets.push(offset);
    return jsonResponse(JSON.stringify({ result: { goods: offset === 0 ? [{ id: 1 }] : [] } }));
  } });
  const found = [];
  for await (const item of goods.goods.iterateListPages({ query: { limit: 1 } })) found.push(item);
  assert.deepEqual(found, [{ id: 1 }]);
  assert.deepEqual(offsets, [0, 1]);
  const overflow = new Client({ accessToken: 'x', fetch: async () => jsonResponse('{"result":{"goods":[{}]}}') });
  await assert.rejects(async () => { for await (const _ of overflow.goods.iterateListPages({ query: { limit: 1, offset: Number.MAX_SAFE_INTEGER } })) {} }, /invalid next offset/);
});

test('offset pagination detects repeated objects despite key order', async () => {
  let calls = 0;
  const client = new Client({ accessToken: 'x', fetch: async () => {
    calls++;
    const item = calls === 1 ? { id: 1, detail: { a: 1, b: 2 } } : { detail: { b: 2, a: 1 }, id: 1 };
    return jsonResponse(JSON.stringify({ result: { goods: [item] } }));
  } });
  const records = [];
  await assert.rejects(async () => {
    for await (const item of client.goods.iterateListPages({ query: { limit: 1 } })) records.push(item);
  }, /repeated page/);
  assert.equal(calls, 2);
  assert.equal(records.length, 1);
});

test('iterators stop on empty API responses and retain other errors', async () => {
  for (const resource of ['pawnTickets', 'goods']) {
    for (const [status, body] of [[204, ''], [200, '{"status":false,"http_code":204}'], [200, '{"status":false,"http_code":"204"}']]) {
      const client = new Client({ accessToken: 'x', fetch: async () => jsonResponse(body, status) });
      const items = [];
      for await (const item of client[resource].iterateListPages()) items.push(item);
      assert.deepEqual(items, [], resource);
    }
    for (const [status, body] of [[503, '{"status":false,"http_code":204}'], [200, '{"status":false,"http_code":412}'], [200, '{"status":false,"http_code":"204.9"}']]) {
      const client = new Client({ accessToken: 'x', fetch: async () => jsonResponse(body, status) });
      await assert.rejects(async () => { for await (const _ of client[resource].iterateListPages()) {} }, ApiException);
    }
  }
  const message = 'Значение поля превышает максимальное количество страниц: 0';
  const validation = (error, httpCode = 412, status = false) => JSON.stringify({ status, http_code: httpCode, error });
  for (const code of [412, '412']) {
    const body = validation([{ field: 'page', message }], code);
    const client = new Client({ accessToken: 'x', fetch: async () => jsonResponse(body, 412) });
    assert.deepEqual(await Array.fromAsync(client.pawnTickets.iterateListPages()), []);
  }
  for (const resource of ['pawnTickets', 'goods']) {
    let calls = 0;
    const collection = resource === 'goods' ? 'goods' : 'pawn_tickets';
    const client = new Client({ accessToken: 'x', fetch: async () => {
      calls++;
      return calls === 1
        ? jsonResponse(JSON.stringify({ result: { [collection]: [{ id: 1 }] } }), 200, { 'Pagination-NextPage': '2' })
        : jsonResponse('', 204);
    } });
    assert.deepEqual(await Array.fromAsync(client[resource].iterateListPages({ query: { limit: 1 } })), [{ id: 1 }]);
    assert.equal(calls, 2);
  }
  for (const [resource, status, body] of [
    ['goods', 412, validation([{ field: 'page', message }])],
    ['pawnTickets', 200, validation([{ field: 'page', message }])],
    ['pawnTickets', 412, validation([{ field: 'page', message }], 413)],
    ['pawnTickets', 412, validation([{ field: 'page', message }], 412, true)],
    ['pawnTickets', 412, validation(null)],
    ['pawnTickets', 412, validation([])],
    ['pawnTickets', 412, validation([null])],
    ['pawnTickets', 412, validation([{ field: 'offset', message }])],
    ['pawnTickets', 412, validation([{ field: 'page', message: message.replace(': 0', ': 1') }])],
    ['pawnTickets', 412, validation([{ field: 'page', message }, { field: 'limit', message: 'invalid' }])],
  ]) {
    const client = new Client({ accessToken: 'x', fetch: async () => jsonResponse(body, status) });
    await assert.rejects(async () => { for await (const _ of client[resource].iterateListPages()) {} }, ApiException);
  }
});

test('storage workplace argument overrides query without modifying caller options', async () => {
  let captured;
  const client = new Client({ accessToken: 'x', fetch: async (url) => { captured = new URL(url); return jsonResponse('{"result":{}}'); } });
  const options = { query: { workplace_id: 99, limit: 3 } };
  await client.storages.list(42, options);
  assert.equal(captured.pathname, '/api/exchange/v1/storage_places');
  assert.equal(captured.searchParams.get('workplace_id'), '42');
  assert.equal(captured.searchParams.get('limit'), '3');
  assert.deepEqual(options, { query: { workplace_id: 99, limit: 3 } });
  assert.throws(() => client.storages.list(''), /Path identifiers/);
});

test('configuration, path, token and upload validation', async () => {
  for (const input of ['bad url', 'https://name:pass@example.com', 'http://example.com']) {
    assert.throws(() => new Client({ baseUrls: { [ApiServer.Exchange]: input } }), TypeError);
  }
  for (const timeoutMs of [0, -1, Infinity, NaN, 2_147_483_648]) assert.throws(() => new Client({ timeoutMs }), /timeoutMs/);
  assert.doesNotThrow(() => new Client({ timeoutMs: 2_147_483_647 }));
  const client = new Client({ accessToken: { token: 'ok', expirationTime: '2030-01-01' }, fetch: async () => jsonResponse('{}') });
  assert.throws(() => client.setAccessToken({ token: 'ok', expirationTime: 123 }), /expiration/);
  assert.throws(() => client.pawnTickets.get(''), /Path identifiers/);
  await assert.rejects(client.images.uploadFile('image', 'a.png'), /Blob/);
  await assert.rejects(client.images.uploadFile(new Blob(['x']), ''), /filename/);
  await assert.rejects(client.images.uploadFile(new Blob(['x']), 'a\nb.png'), /filename/);
  await client.images.uploadFile(new Blob(['x'], { type: 'image/png' }), 'image', { query: { type: 'pawn_good', object_id: 1 } });
  await assert.rejects(client.authenticate(0, ''), /Account ID/);
});

test('upload validates required object metadata before sending the file', async () => {
  let requests = 0;
  const client = new Client({ accessToken: 'token', fetch: async () => { requests++; return jsonResponse('{}'); } });
  const file = new Blob(['x'], { type: 'image/png' });
  for (const options of [undefined, {}, { query: {} }, { query: { type: 'unknown', object_id: 1 } }]) {
    await assert.rejects(client.images.uploadFile(file, 'image.png', options), /type must be/);
  }
  for (const object_id of [undefined, null, true, 0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, '', '0', '-1', '1.5']) {
    await assert.rejects(client.images.uploadFile(file, 'image.png', { query: { type: 'pawn_good', object_id } }), /object_id/);
  }
  for (const workplace_id of [undefined, null, true, 0, '0', '-1']) {
    await assert.rejects(client.images.uploadFile(file, 'image.png', { query: { type: 'client_file', object_id: 1, workplace_id } }), /workplace_id/);
  }
  await assert.rejects(client.images.uploadFile(file, 'image.png', { query: { type: 'pawn_good', object_id: 1, workplace_id: 0 } }), /workplace_id/);
  assert.equal(requests, 0);
  await client.images.uploadFile(file, 'image.png', { query: { type: 'pawn_good', object_id: '9007199254740993', workplace_id: '2' } });
  await client.images.uploadFile(file, 'image.png', { query: { type: 'client_avatar', object_id: 1, workplace_id: 2 } });
  assert.equal(requests, 2);
});

test('caller token changes do not mutate validated client credentials', async () => {
  const tokens = [];
  const source = { token: 'first', expirationTime: null };
  const client = new Client({ accessToken: source, fetch: async (_url, options) => {
    tokens.push(options.headers.get('authorization'));
    return jsonResponse('{}');
  } });
  source.token = 'changed';
  await client.pawnTickets.list();
  client.setAccessToken(source);
  source.token = 'other';
  await client.pawnTickets.list();
  assert.deepEqual(tokens, ['Bearer first', 'Bearer changed']);
});

test('authentication rejects incomplete envelopes and unsupported token types', async () => {
  for (const result of [{}, { access_token: {} }, { access_token: { token: 'x', token_type: 'other' } }]) {
    const client = new Client({ fetch: async () => jsonResponse(JSON.stringify({ result })) });
    await assert.rejects(client.authenticate(1, 'secret'), UnexpectedResponseException);
  }
});

test('JSON escapes and query objects retain their values', async () => {
  let url;
  const client = new Client({ accessToken: 'x', fetch: async input => {
    url = String(input);
    return jsonResponse('{"result":{"text":"escaped \\\" and slash \\\\","integer":42,"decimal":1.5,"exp":1e2}}');
  } });
  const result = await client.request('GET', '/items', { '': { name: false }, list: [1, 2] });
  assert.equal(result.result.text, 'escaped " and slash \\');
  assert.equal(result.result.integer, 42);
  assert.equal(result.result.decimal, 1.5);
  assert.equal(result.result.exp, 100);
  assert.match(url, /name=0/);
  assert.match(url, /list%5B0%5D=1/);
});

test('numeric API codes reject non-finite values', async () => {
  const { numericHttpCode, ApiException } = await import('../dist/errors.js');
  assert.equal(numericHttpCode('1e999'), null);
  assert.equal(numericHttpCode(null), null);
  const response = { data: null, response: new Response(null, { status: 403 }) };
  assert.equal(new ApiException(response).code, 403);
});

test('pagination terminates at the configured page safety limit', async () => {
  const { iteratePages } = await import('../dist/runtime.js');
  let calls = 0;
  const pages = iteratePages({}, async () => ({
    result: { entries: [{ id: ++calls }] }, metadata: { pagination: { next_page: calls + 1 } },
    response: new Response(null, { headers: { 'Pagination-NextPage': String(calls + 1) } }),
  }), 'entries', 'page');
  await assert.rejects(async () => { for await (const _ of pages) {} }, /10,000-page safety limit/);
  assert.equal(calls, 10000);
});

test('base URLs reject password-only credentials and normalize a valid override', async () => {
  assert.throws(() => new Client({ baseUrls: { [ApiServer.Exchange]: 'https://:password@example.com' } }), TypeError);
  let url;
  const client = new Client({ accessToken: 'x', baseUrls: { [ApiServer.Exchange]: 'https://example.com/api/' }, fetch: async input => {
    url = String(input);
    return jsonResponse('{}');
  } });
  await client.pawnTickets.list();
  assert.equal(url, 'https://example.com/api/pawn_tickets');
});

test('multipart fields have a boundary when randomUUID is unavailable', async () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'crypto');
  Object.defineProperty(globalThis, 'crypto', { configurable: true, value: {} });
  try {
    let headers;
    const client = new Client({ accessToken: 'x', fetch: async (_url, init) => {
      headers = init.headers;
      return jsonResponse('{}');
    } });
    await client.request('POST', '/items', {}, { name: 'test' }, ApiServer.Exchange, true, true);
    assert.match(headers.get('content-type'), /^multipart\/form-data; boundary=smartlombard-/);
  } finally {
    if (descriptor) Object.defineProperty(globalThis, 'crypto', descriptor);
    else delete globalThis.crypto;
  }
});

test('query integers preserve identifiers and reject unsafe numbers recursively', async () => {
  let requested;
  const client = new Client({ accessToken: 'token', fetch: async url => {
    requested = new URL(url);
    return jsonResponse('{}');
  } });
  await client.pawnTickets.list({ query: { workplace_id: '9007199254740993', filter: { amount: 1.5 } } });
  assert.equal(requested.searchParams.get('workplace_id'), '9007199254740993');
  assert.equal(requested.searchParams.get('filter[amount]'), '1.5');
  await assert.rejects(client.pawnTickets.list({ query: { filter: { id: 9007199254740993 } } }), /safe integers/);
});

test('client file upload accepts supported documents and sends original bytes', async () => {
  let form;
  const client = new Client({ accessToken: 'token', fetch: async (_url, init) => {
    form = init.body;
    return jsonResponse('{}');
  } });
  await client.images.uploadFile(new Blob(['%PDF-contents']), 'client.pdf', { query: { type: 'client_file', object_id: 1, workplace_id: 2 } });
  assert.equal(form.get('file').type, 'application/pdf');
  assert.equal(await form.get('file').text(), '%PDF-contents');
  await client.images.uploadFile(new Blob(['x'], { type: 'application/vnd.rar' }), 'client.rar', { query: { type: 'client_file', object_id: 1, workplace_id: 2 } });
  assert.equal(form.get('file').type, 'application/vnd.rar');
  await assert.rejects(client.images.uploadFile(new Blob(['x']), 'client.unknown', { query: { type: 'client_file', object_id: 1, workplace_id: 2 } }), /MIME type or a recognized filename/);
  await assert.rejects(client.images.uploadFile(new Blob(['x'], { type: 'application/pdf' }), 'client.pdf', { query: { type: 'client_avatar', object_id: 1, workplace_id: 2 } }), /supported image MIME/);
});

test('custom exchange requires an explicit goods URL before sending a bearer token', async () => {
  const urls = [];
  const fetch = async url => { urls.push(String(url)); return jsonResponse('{}'); };
  const custom = new Client({ accessToken: 'token', baseUrls: { [ApiServer.Exchange]: 'https://test.example/api' }, fetch });
  await assert.rejects(custom.goods.list(), /Goods API URL/);
  assert.deepEqual(urls, []);
  const configured = new Client({ accessToken: 'token', baseUrls: { [ApiServer.Exchange]: 'https://test.example/api', [ApiServer.Goods]: 'https://goods.example/api' }, fetch });
  await configured.goods.list();
  assert.equal(urls[0], 'https://goods.example/api/goods');
  const explicitDefault = new Client({ accessToken: 'token', baseUrls: { [ApiServer.Exchange]: ApiServer.Exchange }, fetch });
  await explicitDefault.goods.list();
  assert.equal(urls[1], `${ApiServer.Goods}/goods`);
});

test('entities and client contracts paginate through page and offset collections', async () => {
  const urls = [];
  const client = new Client({ accessToken: 'token', fetch: async url => {
    const request = new URL(url);
    urls.push(request);
    if (request.pathname.endsWith('/entities')) {
      return jsonResponse(JSON.stringify({ result: { entities: [{ id: 7 }] } }));
    }
    const offset = Number(request.searchParams.get('offset'));
    return jsonResponse(JSON.stringify({ result: { contracts: offset ? [] : [{ id: 9 }] } }));
  } });
  const entities = [];
  for await (const item of client.entities.iterateListPages()) entities.push(item);
  assert.deepEqual(entities, [{ id: 7 }]);
  for (const resource of [client.naturalPersons, client.legalPersons]) {
    const contracts = [];
    for await (const item of resource.iterateContractsPages('a/b', { query: { limit: 1 } })) contracts.push(item);
    assert.deepEqual(contracts, [{ id: 9 }]);
  }
  assert.equal(urls.filter(url => url.pathname.includes('a%2Fb')).length, 4);
  assert.deepEqual(urls.slice(1).map(url => url.searchParams.get('offset')), ['0', '1', '0', '1']);
});

test('JSON request rejects unsafe integers recursively before calling the transport', async () => {
  let calls = 0;
  const client = new Client({ accessToken: 'token', fetch: async () => { calls++; return jsonResponse('{}'); } });
  await assert.rejects(client.request('POST', '/items', {}, { nested: [{ id: 9007199254740992 }] }), /safe range/);
  assert.equal(calls, 0);
  await client.request('POST', '/items', {}, { nested: [{ id: '9007199254740993' }], amount: 10.5 });
  assert.equal(calls, 1);
});

test('pawn creation sends a fractional numeric price and rejects an unsafe integer price', async () => {
  const bodies = [];
  const client = new Client({ accessToken: 'token', fetch: async (_url, init) => {
    bodies.push(JSON.parse(init.body));
    return jsonResponse('{}');
  } });
  const body = { client_id: 1, document_id: 2, workplace_id: 3, entity_id: 4, tariff_id: 5,
    duration: 7, pawn_good: {}, payment_method: 1, price: 854.22 };
  await client.operations.createPawn(body);
  assert.equal(bodies[0].price, 854.22);
  await assert.rejects(client.operations.createPawn({ ...body, price: 9007199254740992 }), /safe range/);
  assert.equal(bodies.length, 1);
});

test('non-finite numbers in nested query and JSON body never reach the transport', async () => {
  const calls = [];
  const client = new Client({ accessToken: 'token', fetch: async (url, init) => {
    calls.push({ url: new URL(url), init });
    return jsonResponse('{}');
  } });
  for (const value of [NaN, Infinity, -Infinity]) {
    await assert.rejects(client.request('POST', '/items', {}, { nested: [{ amount: value }] }), /JSON numbers must be finite/);
    await assert.rejects(client.pawnTickets.list({ query: { filter: { amounts: [value] } } }), /Query numbers must be finite/);
  }
  assert.equal(calls.length, 0);
  await client.request('POST', '/items', { filter: { amount: 1.5 } }, {
    nested: [{ amount: -1.5 }, null], id: '9007199254740993', amount: null,
  });
  assert.equal(calls[0].url.searchParams.get('filter[amount]'), '1.5');
  assert.deepEqual(JSON.parse(calls[0].init.body), {
    nested: [{ amount: -1.5 }, null], id: '9007199254740993', amount: null,
  });
});

test('JSON response preserves exact large integer exponents', async () => {
  const client = new Client({ accessToken: 'token', fetch: async () =>
    jsonResponse('{"result":{"a":9.007199254740993e15,"b":-90071992547409930e-1,"c":1.5e1,"d":1.25,"e":1e1000,"f":0.1,"g":1.0e1001}}') });
  const result = (await client.pawnTickets.list()).result;
  assert.equal(result.a, '9007199254740993');
  assert.equal(result.b, '-9007199254740993');
  assert.equal(result.c, 15);
  assert.equal(result.d, 1.25);
  assert.equal(result.e, '1' + '0'.repeat(1000));
  assert.equal(result.f, 0.1);
  assert.equal(result.g, '1' + '0'.repeat(1001));
});

test('JSON response preserves original integer exponents beyond the expansion limit', async () => {
  for (const literal of ['1e1001', '-1e1001', '1.0e1002', '9007199254740993e999999999999999999999999999']) {
    const client = new Client({ accessToken: 'token', fetch: async () =>
      jsonResponse(`{"result":{"id":${literal}}}`) });
    assert.equal((await client.pawnTickets.list()).result.id, literal);
  }
});

test('ambiguous flattened query keys fail before calling the transport', async () => {
  let calls = 0;
  const client = new Client({ accessToken: 'fixture', fetch: async () => {
    calls++;
    return jsonResponse('{"status":true,"result":{}}');
  } });
  for (const query of [
    { 'filter[active]': true, filter: { active: false } },
    { filter: { active: false }, 'filter[active]': true },
    { 'ids[0]': 1, ids: [2] },
  ]) {
    await assert.rejects(client.pawnTickets.list({ query }), /Duplicate query parameter/);
  }
  assert.equal(calls, 0);

  await client.pawnTickets.list({ query: { 'filter[active]': null, filter: { active: true } } });
  assert.equal(calls, 1);
});
