import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { iteratePages } from '../runtime.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the workplaces category. */
export class Workplaces {
  constructor(private readonly client: RequestClient) {}

  list(options: RequestOptions<Models.WorkplacesListQuery> = {}): Promise<ApiResponse<Models.ResponseWorkplacesListData, Models.ResultWorkplacesListData>> {
    return this.client.request("GET", "/workplaces", options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseWorkplacesListData, Models.ResultWorkplacesListData>>;
  }

  get(workplaceId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseWorkplacesGetData, Models.ResultWorkplacesGetData>> {
    return this.client.request("GET", `/workplaces/${encodePathSegment(workplaceId)}`, options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseWorkplacesGetData, Models.ResultWorkplacesGetData>>;
  }
  /** Yield records lazily from the paginated response. */
  async *iterateListPages(options: RequestOptions<Models.WorkplacesListQuery> = {}): AsyncGenerator<Models.ApiWorkplace> {
    yield* iteratePages<Models.ApiWorkplace>(options, async (query) => this.list({ ...options, query }), ["workplaces"], "page");
  }
}
