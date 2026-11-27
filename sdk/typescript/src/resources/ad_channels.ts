import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the ad channels category. */
export class AdChannels {
  constructor(private readonly client: RequestClient) {}

  list(options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseAdChannelsListData, Models.ResultAdChannelsListData>> {
    return this.client.request("GET", "/ad_channels", options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseAdChannelsListData, Models.ResultAdChannelsListData>>;
  }

}
