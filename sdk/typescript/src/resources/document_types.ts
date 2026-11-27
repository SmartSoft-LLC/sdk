import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the document types category. */
export class DocumentTypes {
  constructor(private readonly client: RequestClient) {}

  list(options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseDocumentTypesListData, Models.ResultDocumentTypesListData>> {
    return this.client.request("GET", "/document_types", options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseDocumentTypesListData, Models.ResultDocumentTypesListData>>;
  }

}
