import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the storages category. */
export class Storages {
  constructor(private readonly client: RequestClient) {}

  list(workplaceId: string | number, options: RequestOptions<Models.StoragesListQuery> = {}): Promise<ApiResponse<Models.ResponseStoragesListData, Models.ResultStoragesListData>> {
    encodePathSegment(workplaceId);
    return this.client.request("GET", `/storage_places`, { ...options.query, workplace_id: workplaceId }, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseStoragesListData, Models.ResultStoragesListData>>;
  }

}
