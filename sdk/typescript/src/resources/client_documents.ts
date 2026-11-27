import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the client documents category. */
export class ClientDocuments {
  constructor(private readonly client: RequestClient) {}

  list(clientId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseClientDocumentsListData, Models.ResultClientDocumentsListData>> {
    return this.client.request("GET", `/clients/natural_persons/${encodePathSegment(clientId)}/documents`, options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseClientDocumentsListData, Models.ResultClientDocumentsListData>>;
  }

  create(clientId: string | number, body: { "documents": Array<Models.ApiDocumentEditInput>; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseClientDocumentsCreateData, Models.ResultClientDocumentsCreateData>> {
    return this.client.request("POST", `/clients/natural_persons/${encodePathSegment(clientId)}/documents`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseClientDocumentsCreateData, Models.ResultClientDocumentsCreateData>>;
  }

  get(clientId: string | number, documentId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseClientDocumentsGetData, Models.ResultClientDocumentsGetData>> {
    return this.client.request("GET", `/clients/natural_persons/${encodePathSegment(clientId)}/documents/${encodePathSegment(documentId)}`, options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseClientDocumentsGetData, Models.ResultClientDocumentsGetData>>;
  }

  update(documentId: string | number, body: Models.ApiDocumentEditInput, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseClientDocumentsUpdateData, Models.ResultClientDocumentsUpdateData>> {
    return this.client.request("PUT", `/clients/natural_persons/documents/${encodePathSegment(documentId)}`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseClientDocumentsUpdateData, Models.ResultClientDocumentsUpdateData>>;
  }

}
