import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { iteratePages } from '../runtime.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the legal persons category. */
export class LegalPersons {
  constructor(private readonly client: RequestClient) {}

  list(options: RequestOptions<Models.LegalPersonsListQuery> = {}): Promise<ApiResponse<Models.ResponseLegalPersonsListData, Models.ResultLegalPersonsListData>> {
    return this.client.request("GET", "/clients/legal_persons", options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseLegalPersonsListData, Models.ResultLegalPersonsListData>>;
  }

  create(body: Models.ApiLegalPersonEditInput, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseLegalPersonsCreateData, Models.ResultLegalPersonsCreateData>> {
    return this.client.request("POST", "/clients/legal_persons", options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseLegalPersonsCreateData, Models.ResultLegalPersonsCreateData>>;
  }

  get(clientLegalPersonId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseLegalPersonsGetData, Models.ResultLegalPersonsGetData>> {
    return this.client.request("GET", `/clients/legal_persons/${encodePathSegment(clientLegalPersonId)}`, options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseLegalPersonsGetData, Models.ResultLegalPersonsGetData>>;
  }

  update(clientLegalId: string | number, body: { "legal_form": string; "legal_name": string; "country": string; "registered_city": string; "street": string; "house": string; "building_number"?: string; "apartment"?: string; "post_index"?: string; "actual_address"?: string; "actual_address_with_registration"?: 0 | 1; "phone"?: string; "director"?: string; "accountant"?: string; "inn"?: string; "bin"?: string; "kpp"?: string; "ogrn"?: string; "okpo"?: string; "oktmo"?: string; "email"?: string; "ad_channel_id"?: number | `${bigint}`; "about"?: string; "warning_message"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseLegalPersonsUpdateData, Models.ResultLegalPersonsUpdateData>> {
    return this.client.request("PUT", `/clients/legal_persons/${encodePathSegment(clientLegalId)}`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseLegalPersonsUpdateData, Models.ResultLegalPersonsUpdateData>>;
  }

  contracts(clientId: string | number, options: RequestOptions<Models.LegalPersonsContractsQuery> = {}): Promise<ApiResponse<Models.ResponseLegalPersonsContractsData, Models.ResultLegalPersonsContractsData>> {
    return this.client.request("GET", `/clients/legal_persons/${encodePathSegment(clientId)}/contracts`, options.query ?? {}, undefined, ApiServer.Goods, true, false, options.signal) as Promise<ApiResponse<Models.ResponseLegalPersonsContractsData, Models.ResultLegalPersonsContractsData>>;
  }
  /** Yield records lazily from the paginated response. */
  async *iterateListPages(options: RequestOptions<Models.LegalPersonsListQuery> = {}): AsyncGenerator<Models.ApiLegalPerson> {
    yield* iteratePages<Models.ApiLegalPerson>(options, async (query) => this.list({ ...options, query }), ["clients_legal_persons"], "page");
  }
  /** Yield records lazily from the paginated response. */
  async *iterateContractsPages(clientId: string | number, options: RequestOptions<Models.LegalPersonsContractsQuery> = {}): AsyncGenerator<Models.ApiContract> {
    yield* iteratePages<Models.ApiContract>(options, async (query) => this.contracts(clientId, { ...options, query }), ["contracts"], "offset");
  }
}
