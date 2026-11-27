import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the integration category. */
export class Integration {
  constructor(private readonly client: RequestClient) {}

  status(options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseIntegrationStatusData, Models.ResultIntegrationStatusData>> {
    return this.client.request("POST", "/status", options.query ?? {}, undefined, ApiServer.Status, false, false, options.signal) as Promise<ApiResponse<Models.ResponseIntegrationStatusData, Models.ResultIntegrationStatusData>>;
  }

}
