import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the bank cards category. */
export class BankCards {
  constructor(private readonly client: RequestClient) {}

  list(clientId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseBankCardsListData, Models.ResultBankCardsListData>> {
    return this.client.request("GET", `/clients/natural_persons/${encodePathSegment(clientId)}/bank_cards`, options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseBankCardsListData, Models.ResultBankCardsListData>>;
  }

  create(clientId: string | number, body: { "bank_cards": Array<Models.ApiBankCardEditInput>; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseBankCardsCreateData, Models.ResultBankCardsCreateData>> {
    return this.client.request("POST", `/clients/natural_persons/${encodePathSegment(clientId)}/bank_cards`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseBankCardsCreateData, Models.ResultBankCardsCreateData>>;
  }

  get(clientId: string | number, bankCardId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseBankCardsGetData, Models.ResultBankCardsGetData>> {
    return this.client.request("GET", `/clients/natural_persons/${encodePathSegment(clientId)}/bank_cards/${encodePathSegment(bankCardId)}`, options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseBankCardsGetData, Models.ResultBankCardsGetData>>;
  }

  update(bankCardId: string | number, body: { "bank_card_number": string; "bank_card_date_end": string; "bank_name"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseBankCardsUpdateData, Models.ResultBankCardsUpdateData>> {
    return this.client.request("PUT", `/clients/natural_persons/bank_card/${encodePathSegment(bankCardId)}`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseBankCardsUpdateData, Models.ResultBankCardsUpdateData>>;
  }

}
