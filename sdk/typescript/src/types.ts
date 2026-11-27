export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | JsonValue[];
export interface JsonObject { [key: string]: JsonValue | undefined }
export type QueryValue = string | number | boolean | null | QueryValue[] | { [key: string]: QueryValue | undefined } | undefined;
export interface RequestOptions<T extends Record<string, QueryValue> = Record<string, QueryValue>> {
  query?: T;
  signal?: AbortSignal;
}
export interface ApiResponse<TData = JsonObject, TResult = unknown> {
  /** Parsed API envelope. Large integers are strings; if the exponent minus fractional digit count exceeds 1000, the original exponent notation is preserved. */
  data: TData;
  /** Original Fetch Response with status and headers; its body has been consumed. */
  response: Response;
  /** Parsed result, or null when the response has no result. */
  result: TResult | null;
  metadata: Record<string, unknown>;
}
export interface AccessToken {
  readonly token: string;
  readonly expirationTime: string | null;
}
