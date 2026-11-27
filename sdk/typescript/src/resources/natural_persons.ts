import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { iteratePages } from '../runtime.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the natural persons category. */
export class NaturalPersons {
  constructor(private readonly client: RequestClient) {}

  list(options: RequestOptions<Models.NaturalPersonsListQuery> = {}): Promise<ApiResponse<Models.ResponseNaturalPersonsListData, Models.ResultNaturalPersonsListData>> {
    return this.client.request("GET", "/clients/natural_persons", options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseNaturalPersonsListData, Models.ResultNaturalPersonsListData>>;
  }

  create(body: Models.ApiNaturalPersonEditInput, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseNaturalPersonsCreateData, Models.ResultNaturalPersonsCreateData>> {
    return this.client.request("POST", "/clients/natural_persons", options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseNaturalPersonsCreateData, Models.ResultNaturalPersonsCreateData>>;
  }

  get(clientNaturalPersonId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseNaturalPersonsGetData, Models.ResultNaturalPersonsGetData>> {
    return this.client.request("GET", `/clients/natural_persons/${encodePathSegment(clientNaturalPersonId)}`, options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseNaturalPersonsGetData, Models.ResultNaturalPersonsGetData>>;
  }

  bonusesHistory(clientId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseNaturalPersonsBonusesHistoryData, Models.ResultNaturalPersonsBonusesHistoryData>> {
    return this.client.request("GET", `/clients/natural_persons/${encodePathSegment(clientId)}/bonuses_history`, options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseNaturalPersonsBonusesHistoryData, Models.ResultNaturalPersonsBonusesHistoryData>>;
  }

  update(clientId: string | number, body: { "name": string; "last_name": string; "patronymic"?: string; "nationality": string; "resident": 1 | 2; "birth_date": string; "registered_city": string; "street": string; "house": string; "appartment"?: string; "place_of_birth"?: string; "actual_address"?: string; "actual_address_with_registration"?: 1 | 0; "phone"?: string; "email"?: string; "gender"?: 1 | 2; "inn"?: string; "iin"?: string; "iin_date_issued"?: string; "snils"?: string; "about"?: string; "warning_message"?: string; "type_loyalty_card"?: number | `${bigint}`; "number_loyalty_card"?: string; "barcode_loyalty_card"?: string; "ad_channel_id"?: number | `${bigint}`; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseNaturalPersonsUpdateData, Models.ResultNaturalPersonsUpdateData>> {
    return this.client.request("PUT", `/clients/natural_persons/${encodePathSegment(clientId)}`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseNaturalPersonsUpdateData, Models.ResultNaturalPersonsUpdateData>>;
  }

  contracts(clientId: string | number, options: RequestOptions<Models.NaturalPersonsContractsQuery> = {}): Promise<ApiResponse<Models.ResponseNaturalPersonsContractsData, Models.ResultNaturalPersonsContractsData>> {
    return this.client.request("GET", `/clients/natural_persons/${encodePathSegment(clientId)}/contracts`, options.query ?? {}, undefined, ApiServer.Goods, true, false, options.signal) as Promise<ApiResponse<Models.ResponseNaturalPersonsContractsData, Models.ResultNaturalPersonsContractsData>>;
  }
  /** Yield records lazily from the paginated response. */
  async *iterateListPages(options: RequestOptions<Models.NaturalPersonsListQuery> = {}): AsyncGenerator<Models.ApiNaturalPerson> {
    yield* iteratePages<Models.ApiNaturalPerson>(options, async (query) => this.list({ ...options, query }), ["clients_natural_persons"], "page");
  }
  /** Yield records lazily from the paginated response. */
  async *iterateContractsPages(clientId: string | number, options: RequestOptions<Models.NaturalPersonsContractsQuery> = {}): AsyncGenerator<Models.ApiContract> {
    yield* iteratePages<Models.ApiContract>(options, async (query) => this.contracts(clientId, { ...options, query }), ["contracts"], "offset");
  }
}
