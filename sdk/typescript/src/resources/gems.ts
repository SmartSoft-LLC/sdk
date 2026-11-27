import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the gems category. */
export class Gems {
  constructor(private readonly client: RequestClient) {}

  list(options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseGemsListData, Models.ResultGemsListData>> {
    return this.client.request("GET", "/pawn_goods/jewelry_gems", options.query ?? {}, undefined, ApiServer.Exchange, false, false, options.signal) as Promise<ApiResponse<Models.ResponseGemsListData, Models.ResultGemsListData>>;
  }

  get(pawnGoodId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseGemsGetData, Models.ResultGemsGetData>> {
    return this.client.request("GET", `/pawn_goods/${encodePathSegment(pawnGoodId)}/jewelry_gems`, options.query ?? {}, undefined, ApiServer.Exchange, false, false, options.signal) as Promise<ApiResponse<Models.ResponseGemsGetData, Models.ResultGemsGetData>>;
  }

}
