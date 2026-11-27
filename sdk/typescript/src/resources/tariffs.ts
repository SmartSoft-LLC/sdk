import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { iteratePages } from '../runtime.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the tariffs category. */
export class Tariffs {
  constructor(private readonly client: RequestClient) {}

  list(options: RequestOptions<Models.TariffsListQuery> = {}): Promise<ApiResponse<Models.ResponseTariffsListData, Models.ResultTariffsListData>> {
    return this.client.request("GET", "/tariffs", options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseTariffsListData, Models.ResultTariffsListData>>;
  }
  /** Yield records lazily from the paginated response. */
  async *iterateListPages(options: RequestOptions<Models.TariffsListQuery> = {}): AsyncGenerator<Models.ApiTariff> {
    yield* iteratePages<Models.ApiTariff>(options, async (query) => this.list({ ...options, query }), ["tariffs"], "page");
  }
}
