import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { iteratePages } from '../runtime.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the entities category. */
export class Entities {
  constructor(private readonly client: RequestClient) {}

  list(options: RequestOptions<Models.EntitiesListQuery> = {}): Promise<ApiResponse<Models.ResponseEntitiesListData, Models.ResultEntitiesListData>> {
    return this.client.request("GET", "/entities", options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseEntitiesListData, Models.ResultEntitiesListData>>;
  }

  get(entityId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseEntitiesGetData, Models.ResultEntitiesGetData>> {
    return this.client.request("GET", `/entities/${encodePathSegment(entityId)}`, options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseEntitiesGetData, Models.ResultEntitiesGetData>>;
  }
  /** Yield records lazily from the paginated response. */
  async *iterateListPages(options: RequestOptions<Models.EntitiesListQuery> = {}): AsyncGenerator<Models.ApiEntity> {
    yield* iteratePages<Models.ApiEntity>(options, async (query) => this.list({ ...options, query }), ["entities"], "page");
  }
}
