import type { AccessToken, ApiResponse, JsonObject, QueryValue } from './types.js';
import { ApiException, UnexpectedResponseException, numericHttpCode } from './errors.js';

export enum ApiServer {
  Exchange = 'https://online.smartlombard.ru/api/exchange/v1',
  Goods = 'https://goods.api.smartlombard.ru/api/exchange/v1',
  Status = 'https://online.smartlombard.ru',
}

export type Fetch = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;
export interface RequestClient {
  request(method: string, path: string, query?: Record<string, QueryValue>, body?: JsonObject | FormData, server?: ApiServer, authenticated?: boolean, multipart?: boolean, signal?: AbortSignal): Promise<ApiResponse<JsonObject, unknown>>;
  uploadFile(path: string, file: Blob, filename: string, query?: Record<string, QueryValue>, server?: ApiServer, authenticated?: boolean, signal?: AbortSignal): Promise<ApiResponse>;
}

/** Lazily reads a paginated list, making one request only when iteration advances. */
export async function* iteratePages<T>(
  options: { query?: Record<string, QueryValue>; signal?: AbortSignal },
  fetchPage: (query: Record<string, QueryValue>) => Promise<import('./types.js').ApiResponse>,
  collectionKey: string | string[],
  mode: 'page' | 'offset',
): AsyncGenerator<T> {
  const initial = { ...(options.query ?? {}) };
  const rawLimit = initial.limit ?? 20;
  if (typeof rawLimit !== 'number' && (typeof rawLimit !== 'string' || !/^[0-9]+$/.test(rawLimit))) throw new TypeError('Pagination limit must be an integer from 1 to 100.');
  const limit = Number(rawLimit);
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) throw new TypeError('Pagination limit must be an integer from 1 to 100.');
  const rawPosition = initial[mode] ?? (mode === 'page' ? 1 : 0);
  if (typeof rawPosition !== 'number' && (typeof rawPosition !== 'string' || !/^[0-9]+$/.test(rawPosition))) throw new TypeError('Pagination position is invalid.');
  let position = Number(rawPosition);
  if (!Number.isSafeInteger(position) || position < 0 || (mode === 'page' && position < 1)) throw new TypeError('Pagination position is invalid.');
  let previousOffsetPage: string | undefined;
  let requests = 0;
  while (true) {
    if (++requests > 10_000) throw new TypeError('Pagination exceeded the 10,000-page safety limit.');
    let response: ApiResponse;
    try {
      response = await fetchPage({ ...initial, [mode]: position, limit });
    } catch (error) {
      if (error instanceof ApiException && error.response.data.status === false) {
        const data = error.response.data;
        if (error.response.response.status === 200 && (data.http_code === 204 || data.http_code === '204')) return;
        // При пустой выборке сервер сообщает о нулевом числе страниц через ошибку валидации.
        if (mode === 'page' && error.response.response.status === 412 &&
            (data.http_code === 412 || data.http_code === '412') &&
            Array.isArray(data.error) && data.error.length === 1 && isObject(data.error[0]) &&
            data.error[0].field === 'page' &&
            data.error[0].message === 'Значение поля превышает максимальное количество страниц: 0') return;
      }
      throw error;
    }
    if (response.response.status === 204) return;
    const path = Array.isArray(collectionKey) ? collectionKey : [collectionKey];
    let items: unknown = response.result;
    for (const key of path) {
      items = typeof items === 'object' && items !== null ? (items as Record<string, unknown>)[key] : undefined;
    }
    if (!Array.isArray(items)) throw new TypeError(`Expected API result to contain an array named ${collectionKey}.`);
    if (items.length === 0) return;
    if (items.some(item => !isObject(item))) throw new TypeError(`Expected ${collectionKey} entries to be objects.`);
    if (mode === 'offset') {
      // Порядок полей объекта не влияет на содержимое страницы.
      const fingerprint = JSON.stringify(items, (_key, value: unknown) =>
        isObject(value) ? Object.fromEntries(Object.entries(value).sort(([left], [right]) => left < right ? -1 : 1)) : value,
      );
      if (fingerprint === previousOffsetPage) throw new TypeError('Offset pagination returned a repeated page.');
      previousOffsetPage = fingerprint;
    }
    for (const item of items) yield item as T;
    if (mode === 'offset') {
      if (items.length < limit) return;
      const nextOffset = position + items.length;
      if (!Number.isSafeInteger(nextOffset) || nextOffset <= position) throw new TypeError('Offset pagination returned an invalid next offset.');
      position = nextOffset;
      continue;
    }
    const nextValue = response.response.headers.get('Pagination-NextPage');
    if (nextValue === null || nextValue === undefined || nextValue === '') {
      return;
    } else {
      if (typeof nextValue === 'string' && !/^[0-9]+$/.test(nextValue)) throw new TypeError('Pagination returned a malformed next page.');
      const next = Number(nextValue);
      if (!Number.isSafeInteger(next) || next < 1) throw new TypeError('Pagination returned a malformed next page.');
      if (next <= position) throw new TypeError('Pagination returned a non-advancing next page.');
      position = next;
    }
  }
}
export function encodePathSegment(value: string | number): string {
  if ((typeof value === 'number' && !Number.isSafeInteger(value)) || String(value) === '') throw new TypeError('Path identifiers must be non-empty strings or safe integers.');
  return encodeURIComponent(String(value)).replace(/[!'()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
}

function validateBaseUrl(input: string): string {
  if (/[?#]/.test(input)) throw new TypeError('API base URL must not contain a query or fragment.');
  let url: URL;
  try { url = new URL(input); } catch { throw new TypeError('API base URL must be a valid HTTPS URL.'); }
  if (url.protocol !== 'https:' || url.username || url.password) throw new TypeError('API base URL must be an HTTPS URL without credentials, query or fragment.');
  return input.replace(/\/+$/, '');
}

function queryPairs(value: QueryValue, key: string, pairs: string[], seen: Set<string>): void {
  if (value === undefined || value === null) return;
  if (Array.isArray(value)) {
    value.forEach((item, index) => queryPairs(item, `${key}[${index}]`, pairs, seen));
  } else if (typeof value === 'object') {
    for (const [child, item] of Object.entries(value)) queryPairs(item, key ? `${key}[${child}]` : child, pairs, seen);
  } else {
    if (typeof value === 'number' && !Number.isFinite(value)) {
      throw new TypeError('Query numbers must be finite.');
    }
    if (typeof value === 'number' && Number.isInteger(value) && !Number.isSafeInteger(value)) {
      throw new TypeError('Integer query values must be safe integers or decimal strings.');
    }
    if (seen.has(key)) throw new TypeError(`Duplicate query parameter: ${key}`);
    seen.add(key);
    const scalar = typeof value === 'boolean' ? (value ? '1' : '0') : String(value);
    const encode = (part: string) => encodeURIComponent(part).replace(/[!'()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
    pairs.push(`${encode(key)}=${encode(scalar)}`);
  }
}
function queryString(query: Record<string, QueryValue>): string {
  const pairs: string[] = [];
  const seen = new Set<string>();
  for (const [key, value] of Object.entries(query)) queryPairs(value, key, pairs, seen);
  return pairs.join('&');
}

/** Preserve large integer literals before JSON.parse can round them. */
function parseJson(text: string): unknown {
  let output = '';
  let inString = false;
  let escaped = false;
  for (let index = 0; index < text.length;) {
    const char = text[index];
    if (inString) {
      output += char;
      index++;
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') { inString = true; output += char; index++; continue; }
    if (char === '-' || (char !== undefined && char >= '0' && char <= '9')) {
      const match = text.slice(index).match(/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/);
      if (match) {
        const token = match[0];
        const matchParts = token.match(/^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/)!;
        const digits = matchParts[2] + (matchParts[3] ?? '');
        const shift = Number(matchParts[4] ?? 0) - (matchParts[3]?.length ?? 0);
        const trailing = shift < 0 ? digits.slice(shift) : '';
        const isInteger = shift >= 0 || (-shift <= digits.length && /^0*$/.test(trailing));
        if (isInteger && !Number.isSafeInteger(Number(token))) {
          let exact = token;
          if (Number.isSafeInteger(shift) && shift <= 1000) {
            const magnitude = shift >= 0 ? digits + '0'.repeat(shift) : digits.slice(0, shift);
            exact = (BigInt(matchParts[1] + magnitude)).toString();
          }
          output += JSON.stringify(exact);
        } else output += token;
        index += token.length;
        continue;
      }
    }
    output += char;
    index++;
  }
  return JSON.parse(output);
}
function isObject(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }

export class ClientCore implements RequestClient {
  private accessToken: AccessToken | null = null;
  private readonly baseUrls: Partial<Record<ApiServer, string>>;
  private readonly timeoutMs: number;
  constructor(private readonly fetchImpl: Fetch = globalThis.fetch.bind(globalThis), options: { accessToken?: string | AccessToken; baseUrls?: Partial<Record<ApiServer, string>>; timeoutMs?: number } = {}) {
    this.timeoutMs = options.timeoutMs ?? 30_000;
    if (!Number.isFinite(this.timeoutMs) || this.timeoutMs <= 0 || this.timeoutMs > 2_147_483_647) throw new TypeError('timeoutMs must be a positive number no greater than 2147483647.');
    this.baseUrls = {};
    for (const [server, base] of Object.entries(options.baseUrls ?? {})) {
      if (!Object.values(ApiServer).includes(server as ApiServer)) throw new TypeError(`Unknown API server: ${server}`);
      this.baseUrls[server as ApiServer] = validateBaseUrl(base);
    }
    if (options.accessToken !== undefined) this.setAccessToken(options.accessToken);
  }
  setAccessToken(token: string | AccessToken | null): void {
    if (token === null) { this.accessToken = null; return; }
    const value = typeof token === 'string' ? token : token?.token;
    if (typeof value !== 'string' || !value || /[\x00-\x20\x7f]/.test(value)) throw new TypeError('Invalid access token.');
    if (typeof token !== 'string' && token.expirationTime !== null && typeof token.expirationTime !== 'string') throw new TypeError('Invalid access token expiration time.');
    this.accessToken = { token: value, expirationTime: typeof token === 'string' ? null : token.expirationTime };
  }
  async uploadFile(path: string, file: Blob, filename: string, query: Record<string, QueryValue> = {}, server = ApiServer.Exchange, authenticated = true, signal?: AbortSignal): Promise<ApiResponse> {
    if (!(file instanceof Blob)) throw new TypeError('file must be a Blob or File.');
    if (!filename || /[\r\n\0]/.test(filename)) throw new TypeError('filename must be a non-empty file name.');
    const positiveIdentifier = (value: QueryValue): boolean => {
      if (typeof value === 'number') return Number.isSafeInteger(value) && value > 0;
      return typeof value === 'string' && /^[0-9]+$/.test(value) && /[1-9]/.test(value);
    };
    if (query.type !== 'pawn_good' && query.type !== 'client_file' && query.type !== 'client_avatar') {
      throw new TypeError('type must be pawn_good, client_file, or client_avatar.');
    }
    if (!positiveIdentifier(query.object_id)) throw new TypeError('object_id must be a positive integer or decimal string.');
    if ((query.type !== 'pawn_good' || query.workplace_id !== undefined) && !positiveIdentifier(query.workplace_id)) {
      throw new TypeError('workplace_id must be a positive integer or decimal string.');
    }
    const mimeByExtension: Record<string, string> = {
      jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp',
    };
    const clientFileMime: Record<string, string> = {
      ...mimeByExtension, pdf: 'application/pdf',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      txt: 'text/plain', csv: 'text/csv', zip: 'application/zip',
      rar: 'application/vnd.rar', '7z': 'application/x-7z-compressed',
    };
    const supported = query.type === 'client_file' ? clientFileMime : mimeByExtension;
    const extension = filename.slice(filename.lastIndexOf('.') + 1).toLowerCase();
    const mimeType = file.type || supported[extension];
    if (!mimeType) {
      throw new TypeError('file must have a MIME type or a recognized filename extension.');
    }
    if (query.type !== 'client_file' && !Object.values(supported).includes(mimeType.toLowerCase())) {
      throw new TypeError('file must use a supported image MIME type.');
    }
    const typedFile = file.type.toLowerCase() === mimeType.toLowerCase() ? file : file.slice(0, file.size, mimeType);
    const form = new FormData();
    form.append('file', typedFile, filename);
    return this.request('POST', path, query, form, server, authenticated, true, signal);
  }
  async request(method: string, path: string, query: Record<string, QueryValue> = {}, body?: JsonObject | FormData, server = ApiServer.Exchange, authenticated = true, multipart = false, signal?: AbortSignal): Promise<ApiResponse> {
    if (!path.startsWith('/') || path.startsWith('//') || /[?#\\\x00-\x20\x7f]/.test(path) || /(?:^|\/)\.{1,2}(?:\/|$)/.test(decodeURIComponent(path))) throw new TypeError('Invalid relative API path.');
    if (authenticated && !this.accessToken) throw new Error('Set an access token or call authenticate() first.');
    if (!Object.values(ApiServer).includes(server)) throw new TypeError('Unknown API server.');
    if (authenticated && server === ApiServer.Goods && this.baseUrls[ApiServer.Exchange] &&
        this.baseUrls[ApiServer.Exchange] !== ApiServer.Exchange && !this.baseUrls[ApiServer.Goods]) {
      throw new Error('Set a Goods API URL for the selected Exchange environment.');
    }
    const url = new URL(`${this.baseUrls[server] ?? server}${path}`);
    const qs = queryString(query);
    if (qs) url.search = qs;
    const headers = new Headers({ Accept: 'application/json' });
    if (authenticated && this.accessToken) headers.set('Authorization', `Bearer ${this.accessToken.token}`);
    let payload: BodyInit | undefined;
    if (body !== undefined) {
      if (multipart) {
        if (body instanceof FormData) payload = body;
        else {
          const boundaryId = globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
          const boundary = `smartlombard-${boundaryId.replaceAll('-', '')}`;
          const fields = Object.entries(body).map(([key, value]) => `--${boundary}\r\nContent-Disposition: form-data; name="${key}"\r\n\r\n${String(value)}\r\n`).join('');
          payload = `${fields}--${boundary}--\r\n`;
          headers.set('Content-Type', `multipart/form-data; boundary=${boundary}`);
        }
      } else {
        payload = JSON.stringify(body, (_key, value: unknown) => {
          if (typeof value === 'number' && !Number.isFinite(value)) {
            throw new TypeError('JSON numbers must be finite.');
          }
          if (typeof value === 'number' && Number.isInteger(value) && !Number.isSafeInteger(value)) {
            throw new TypeError('Integer values outside the safe range must be decimal strings.');
          }
          return value;
        });
        headers.set('Content-Type', 'application/json');
      }
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new DOMException('The request timed out.', 'TimeoutError')), this.timeoutMs);
    try {
      const response = await this.fetchImpl(url, { method, headers, ...(payload === undefined ? {} : { body: payload }), signal: signal ? AbortSignal.any([controller.signal, signal]) : controller.signal, redirect: 'manual' });
      const raw = await response.text();
      if (raw === '' && response.status === 204) return { data: {}, response, result: null, metadata: {} };
      let decoded: unknown;
      try {
        decoded = parseJson(raw);
        if (!isObject(decoded)) throw new TypeError('API response must be a JSON object.');
      } catch (error) { throw new UnexpectedResponseException(response, error); }
      const apiResponse: ApiResponse = { data: decoded as import('./types.js').JsonObject, response, result: decoded.result ?? null, metadata: isObject(decoded.metadata) ? decoded.metadata : {} };
      const rawCode = decoded.http_code;
      const code = numericHttpCode(rawCode);
      if (response.status < 200 || response.status >= 300 || decoded.status === false || (code !== null && code >= 400)) throw new ApiException(apiResponse);
      return apiResponse;
    } finally { clearTimeout(timer); }
  }
  async authenticate(accountId: number, secretKey: string, signal?: AbortSignal): Promise<AccessToken> {
    if (!Number.isSafeInteger(accountId) || accountId < 1 || typeof secretKey !== 'string' || !secretKey) throw new TypeError('Account ID and secret key are required.');
    const response = await this.request('POST', '/auth/access_token', {}, { account_id: accountId, secret_key: secretKey }, ApiServer.Exchange, false, true, signal);
    const envelope = response.data as Record<string, unknown>;
    const tokenData = isObject(envelope.result) && isObject(envelope.result.access_token) ? envelope.result.access_token : null;
    if (!tokenData || typeof tokenData.token !== 'string' || tokenData.token === '' || (tokenData.token_type !== undefined && String(tokenData.token_type).toLowerCase() !== 'bearer')) throw new UnexpectedResponseException(response.response);
    const token = Object.freeze({ token: tokenData.token, expirationTime: typeof tokenData.expiration_time === 'string' ? tokenData.expiration_time : null });
    try { this.setAccessToken(token); } catch (error) { throw new UnexpectedResponseException(response.response, error); }
    return token;
  }
}
