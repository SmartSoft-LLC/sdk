import type { ApiResponse } from './types.js';

export class ApiException extends Error {
  readonly response: ApiResponse;
  readonly code: number;
  constructor(response: ApiResponse) {
    super(`SmartLombard API returned an error (HTTP ${response.response.status}).`);
    this.name = 'ApiException';
    this.response = response;
    const code = response.data && typeof response.data === 'object' ? (response.data as Record<string, unknown>).http_code : undefined;
    const parsed = numericHttpCode(code);
    this.code = parsed !== null && parsed >= 400 ? parsed : response.response.status;
  }
}
export class UnexpectedResponseException extends Error {
  readonly response: Response;
  readonly code: number;
  constructor(response: Response, cause?: unknown) {
    super('SmartLombard returned an invalid or unexpected response.', { cause });
    this.name = 'UnexpectedResponseException';
    this.response = response;
    this.code = response.status;
  }
}

/** API codes may be JSON numbers or numeric strings. */
export function numericHttpCode(value: unknown): number | null {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  if (typeof value === 'string' && !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(value.trim())) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : null;
}
