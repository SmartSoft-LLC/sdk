import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the cash category. */
export class Cash {
  constructor(private readonly client: RequestClient) {}

  open(body: { "workplace_id": number | `${bigint}`; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseCashOpenData, Models.ResultCashOpenData>> {
    return this.client.request("POST", "/cash/open", options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseCashOpenData, Models.ResultCashOpenData>>;
  }

  close(body: { "workplace_id": number | `${bigint}`; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseCashCloseData, Models.ResultCashCloseData>> {
    return this.client.request("POST", "/cash/close", options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseCashCloseData, Models.ResultCashCloseData>>;
  }

}
