import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { iteratePages } from '../runtime.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the elementary operations category. */
export class ElementaryOperations {
  constructor(private readonly client: RequestClient) {}

  list(options: RequestOptions<Models.ElementaryOperationsListQuery> = {}): Promise<ApiResponse<Models.ResponseElementaryOperationsListData, Models.ResultElementaryOperationsListData>> {
    return this.client.request("GET", "/elementary_operations", options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseElementaryOperationsListData, Models.ResultElementaryOperationsListData>>;
  }

  get(operationId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseElementaryOperationsGetData, Models.ResultElementaryOperationsGetData>> {
    return this.client.request("GET", `/elementary_operations/${encodePathSegment(operationId)}`, options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseElementaryOperationsGetData, Models.ResultElementaryOperationsGetData>>;
  }
  /** Yield records lazily from the paginated response. */
  async *iterateListPages(options: RequestOptions<Models.ElementaryOperationsListQuery> = {}): AsyncGenerator<Models.ApiElementaryOperation> {
    yield* iteratePages<Models.ApiElementaryOperation>(options, async (query) => this.list({ ...options, query }), ["operations"], "page");
  }
}
