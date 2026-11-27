import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { iteratePages } from '../runtime.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the goods category. */
export class Goods {
  constructor(private readonly client: RequestClient) {}

  list(options: RequestOptions<Models.GoodsListQuery> = {}): Promise<ApiResponse<Models.ResponseGoodsListData, Models.ResultGoodsListData>> {
    return this.client.request("GET", "/goods", options.query ?? {}, undefined, ApiServer.Goods, true, false, options.signal) as Promise<ApiResponse<Models.ResponseGoodsListData, Models.ResultGoodsListData>>;
  }
  /** Yield records lazily from the paginated response. */
  async *iterateListPages(options: RequestOptions<Models.GoodsListQuery> = {}): AsyncGenerator<Models.ApiGood> {
    yield* iteratePages<Models.ApiGood>(options, async (query) => this.list({ ...options, query }), ["goods"], "offset");
  }
}
