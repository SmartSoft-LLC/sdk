import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the images category. */
export class Images {
  constructor(private readonly client: RequestClient) {}

  upload(options: RequestOptions<Models.ImagesUploadQuery> = {}): Promise<ApiResponse<Models.ResponseImagesUploadData, Models.ResultImagesUploadData>> {
    return this.client.request("POST", "/image/upload", options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseImagesUploadData, Models.ResultImagesUploadData>>;
  }

  uploadFile(file: Blob, filename: string, options: { query: Models.ImagesUploadFileQuery; signal?: AbortSignal }): Promise<ApiResponse<Models.ResponseImagesUploadData, Models.ResultImagesUploadData>> {
    return this.client.uploadFile('/image/upload', file, filename, options?.query ?? {}, ApiServer.Exchange, true, options?.signal) as Promise<ApiResponse<Models.ResponseImagesUploadData, Models.ResultImagesUploadData>>;
  }

}
