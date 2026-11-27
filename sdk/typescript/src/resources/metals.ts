import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { iteratePages } from '../runtime.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the metals category. */
export class Metals {
  constructor(private readonly client: RequestClient) {}

  list(options: RequestOptions<Models.MetalsListQuery> = {}): Promise<ApiResponse<Models.ResponseMetalsListData, Models.ResultMetalsListData>> {
    return this.client.request("GET", "/metals", options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseMetalsListData, Models.ResultMetalsListData>>;
  }

  standards(metalId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseMetalsStandardsData, Models.ResultMetalsStandardsData>> {
    return this.client.request("GET", `/metals/${encodePathSegment(metalId)}/metals_standarts`, options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseMetalsStandardsData, Models.ResultMetalsStandardsData>>;
  }
  /** Yield records lazily from the paginated response. */
  async *iterateListPages(options: RequestOptions<Models.MetalsListQuery> = {}): AsyncGenerator<Models.ApiMetal> {
    yield* iteratePages<Models.ApiMetal>(options, async (query) => this.list({ ...options, query }), ["metals"], "page");
  }
}
