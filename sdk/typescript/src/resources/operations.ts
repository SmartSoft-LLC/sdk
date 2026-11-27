import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { iteratePages } from '../runtime.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the operations category. */
export class Operations {
  constructor(private readonly client: RequestClient) {}

  list(options: RequestOptions<Models.OperationsListQuery> = {}): Promise<ApiResponse<Models.ResponseOperationsListData, Models.ResultOperationsListData>> {
    return this.client.request("GET", "/operations", options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsListData, Models.ResultOperationsListData>>;
  }

  get(operationId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsGetData, Models.ResultOperationsGetData>> {
    return this.client.request("GET", `/operations/${encodePathSegment(operationId)}`, options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsGetData, Models.ResultOperationsGetData>>;
  }

  createPawn(body: { "client_id": number | `${bigint}`; "document_id": number | `${bigint}`; "workplace_id": number | `${bigint}`; "entity_id": number | `${bigint}`; "tariff_id": number | `${bigint}`; "duration": number | `${bigint}`; "price": number; "pawn_good": { "pawn_good_ids"?: Array<number | `${bigint}`>; "new_pawn_goods"?: Array<Models.ApiPawnGoodEditInput | Models.ApiPawnGoodJewelryExtraInput | Models.ApiPawnGoodVehicleExtraInput | Models.ApiPawnGoodPhoneExtraInput | Models.ApiPawnGoodTabletEbookExtraInput | Models.ApiPawnGoodPhotoEquipExtraInput | Models.ApiPawnGoodTvVideoExtraInput | Models.ApiPawnGoodWatchExtraInput | Models.ApiPawnGoodHomeApplianceExtraInput | Models.ApiPawnGoodToolExtraInput | Models.ApiPawnGoodPcComponentExtraInput | Models.ApiPawnGoodClothesExtraInput | Models.ApiPawnGoodKidsClothesExtraInput | Models.ApiPawnGoodLaptopExtraInput>; [key: string]: JsonValue | undefined }; "payment_method": 1 | 2; "bank_detail_id"?: number | `${bigint}`; "ad_channel_id"?: number | `${bigint}`; "test_operation"?: 0 | 1; "comment"?: string; "open_date"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsCreatePawnData, Models.ResultOperationsCreatePawnData>> {
    return this.client.request("POST", "/pawn_tickets/operations", options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsCreatePawnData, Models.ResultOperationsCreatePawnData>>;
  }

  updatePawn(operationId: string | number, body: { "document_id": number | `${bigint}`; "tariff_id": number | `${bigint}`; "duration": number | `${bigint}`; "price": number; "payment_method": 1 | 2; "bank_detail_id"?: number | `${bigint}`; "ad_channel_id"?: number | `${bigint}`; "test_operation"?: 0 | 1; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsUpdatePawnData, Models.ResultOperationsUpdatePawnData>> {
    return this.client.request("PUT", `/pawn_tickets/operations/${encodePathSegment(operationId)}`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsUpdatePawnData, Models.ResultOperationsUpdatePawnData>>;
  }

  createProlongation(pawnTicketId: string | number, body: { "document_id": number | `${bigint}`; "duration": number | `${bigint}`; "sum_percent_pay": number; "payment_method": 1 | 2; "bank_detail_id"?: number | `${bigint}`; "sum_bonus_pay"?: number | `${bigint}`; "comment"?: string; "open_date"?: string; "workplace_id"?: number | `${bigint}`; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsCreateProlongationData, Models.ResultOperationsCreateProlongationData>> {
    return this.client.request("POST", `/pawn_tickets/${encodePathSegment(pawnTicketId)}/operations/prolongations`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsCreateProlongationData, Models.ResultOperationsCreateProlongationData>>;
  }

  updateProlongation(operationId: string | number, body: { "document_id": number | `${bigint}`; "duration": number | `${bigint}`; "sum_percent_pay": number; "payment_method": 1 | 2; "bank_detail_id"?: number | `${bigint}`; "sum_bonus_pay"?: number | `${bigint}`; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsUpdateProlongationData, Models.ResultOperationsUpdateProlongationData>> {
    return this.client.request("PUT", `/pawn_tickets/operations/${encodePathSegment(operationId)}/prolongations`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsUpdateProlongationData, Models.ResultOperationsUpdateProlongationData>>;
  }

  createRepledge(pawnTicketId: string | number, body: { "document_id": number | `${bigint}`; "tariff_id": number | `${bigint}`; "duration": number | `${bigint}`; "sum_percent_pay": number; "payment_method": 1 | 2; "bank_detail_id"?: number | `${bigint}`; "payment_method_close"?: 1 | 2; "bank_detail_close_id"?: number | `${bigint}`; "settings_difference"?: 0 | 1; "sum_bonus_pay"?: number | `${bigint}`; "open_date"?: string; "comment"?: string; "workplace_id"?: number | `${bigint}`; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsCreateRepledgeData, Models.ResultOperationsCreateRepledgeData>> {
    return this.client.request("POST", `/pawn_tickets/${encodePathSegment(pawnTicketId)}/operations/repledges`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsCreateRepledgeData, Models.ResultOperationsCreateRepledgeData>>;
  }

  updateRepledge(operationId: string | number, body: { "document_id": number | `${bigint}`; "tariff_id": number | `${bigint}`; "duration": number | `${bigint}`; "sum_percent_pay": number; "payment_method": 1 | 2; "bank_detail_id"?: number | `${bigint}`; "payment_method_close"?: 1 | 2; "bank_detail_close_id"?: number | `${bigint}`; "sum_bonus_pay"?: number | `${bigint}`; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsUpdateRepledgeData, Models.ResultOperationsUpdateRepledgeData>> {
    return this.client.request("PUT", `/pawn_tickets/operations/${encodePathSegment(operationId)}/repledges`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsUpdateRepledgeData, Models.ResultOperationsUpdateRepledgeData>>;
  }

  createAdditional(pawnTicketId: string | number, body: { "document_id": number | `${bigint}`; "tariff_id": number | `${bigint}`; "entity_id": number | `${bigint}`; "duration": number | `${bigint}`; "price_add": number; "payment_method": 1 | 2; "bank_detail_id"?: number | `${bigint}`; "payment_method_close"?: 1 | 2; "bank_detail_close_id"?: number | `${bigint}`; "open_date"?: string; "comment"?: string; "workplace_id"?: number | `${bigint}`; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsCreateAdditionalData, Models.ResultOperationsCreateAdditionalData>> {
    return this.client.request("POST", `/pawn_tickets/${encodePathSegment(pawnTicketId)}/operations/additionals`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsCreateAdditionalData, Models.ResultOperationsCreateAdditionalData>>;
  }

  updateAdditional(operationId: string | number, body: { "document_id": number | `${bigint}`; "tariff_id": number | `${bigint}`; "duration": number | `${bigint}`; "price_add": number; "payment_method": 1 | 2; "bank_detail_id"?: number | `${bigint}`; "payment_method_close"?: 1 | 2; "bank_detail_close_id"?: number | `${bigint}`; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsUpdateAdditionalData, Models.ResultOperationsUpdateAdditionalData>> {
    return this.client.request("PUT", `/pawn_tickets/operations/${encodePathSegment(operationId)}/additionals`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsUpdateAdditionalData, Models.ResultOperationsUpdateAdditionalData>>;
  }

  createPartialBuyout(pawnTicketId: string | number, body: { "document_id": number | `${bigint}`; "tariff_id": number | `${bigint}`; "entity_id": number | `${bigint}`; "duration": number | `${bigint}`; "sum_partial_buyout": number; "sum_percent_pay": number; "payment_method": 1 | 2; "bank_detail_id"?: number | `${bigint}`; "payment_method_close"?: 1 | 2; "bank_detail_close_id"?: number | `${bigint}`; "sum_bonus_pay"?: number | `${bigint}`; "comment"?: string; "open_date"?: string; "workplace_id"?: number | `${bigint}`; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsCreatePartialBuyoutData, Models.ResultOperationsCreatePartialBuyoutData>> {
    return this.client.request("POST", `/pawn_tickets/${encodePathSegment(pawnTicketId)}/operations/partial_buyout`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsCreatePartialBuyoutData, Models.ResultOperationsCreatePartialBuyoutData>>;
  }

  updatePartialBuyout(operationId: string | number, body: { "document_id": number | `${bigint}`; "tariff_id": number | `${bigint}`; "duration": number | `${bigint}`; "sum_partial_buyout": number; "sum_percent_pay": number; "payment_method": 1 | 2; "bank_detail_id"?: number | `${bigint}`; "payment_method_close"?: 1 | 2; "bank_detail_close_id"?: number | `${bigint}`; "sum_bonus_pay"?: number | `${bigint}`; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsUpdatePartialBuyoutData, Models.ResultOperationsUpdatePartialBuyoutData>> {
    return this.client.request("PUT", `/pawn_tickets/operations/${encodePathSegment(operationId)}/partial_buyout`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsUpdatePartialBuyoutData, Models.ResultOperationsUpdatePartialBuyoutData>>;
  }

  createPartialBuyoutPawnGood(pawnTicketId: string | number, body: { "document_id": number | `${bigint}`; "tariff_id": number | `${bigint}`; "entity_id": number | `${bigint}`; "duration": number | `${bigint}`; "sum_partial_buyout": number; "sum_percent_pay": number; "pawn_good_ids"?: Array<number | `${bigint}`>; "payment_method": 1 | 2; "bank_detail_id"?: number | `${bigint}`; "payment_method_close"?: 1 | 2; "bank_detail_close_id"?: number | `${bigint}`; "sum_bonus_pay"?: number | `${bigint}`; "comment"?: string; "open_date"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsCreatePartialBuyoutPawnGoodData, Models.ResultOperationsCreatePartialBuyoutPawnGoodData>> {
    return this.client.request("POST", `/pawn_tickets/${encodePathSegment(pawnTicketId)}/operations/partial_buyout_pawn_good`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsCreatePartialBuyoutPawnGoodData, Models.ResultOperationsCreatePartialBuyoutPawnGoodData>>;
  }

  updatePartialBuyoutPawnGood(operationId: string | number, body: { "document_id": number | `${bigint}`; "tariff_id": number | `${bigint}`; "entity_id": number | `${bigint}`; "duration": number | `${bigint}`; "sum_partial_buyout": number; "sum_percent_pay": number; "payment_method": 1 | 2; "bank_detail_id"?: number | `${bigint}`; "payment_method_close"?: 1 | 2; "bank_detail_close_id"?: number | `${bigint}`; "sum_bonus_pay"?: number | `${bigint}`; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsUpdatePartialBuyoutPawnGoodData, Models.ResultOperationsUpdatePartialBuyoutPawnGoodData>> {
    return this.client.request("PUT", `/pawn_tickets/operations/${encodePathSegment(operationId)}/partial_buyout_pawn_good`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsUpdatePartialBuyoutPawnGoodData, Models.ResultOperationsUpdatePartialBuyoutPawnGoodData>>;
  }

  createBuyout(pawnTicketId: string | number, body: { "document_id": number | `${bigint}`; "sum_buyout": number; "payment_method": 1 | 2; "bank_detail_id"?: number | `${bigint}`; "sum_bonus_pay"?: number | `${bigint}`; "open_date"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsCreateBuyoutData, Models.ResultOperationsCreateBuyoutData>> {
    return this.client.request("POST", `/pawn_tickets/${encodePathSegment(pawnTicketId)}/operations/buyouts`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsCreateBuyoutData, Models.ResultOperationsCreateBuyoutData>>;
  }

  updateBuyout(operationId: string | number, body: { "document_id": number | `${bigint}`; "sum_buyout": number; "payment_method": 1 | 2; "bank_detail_id"?: number | `${bigint}`; "sum_bonus_pay"?: number | `${bigint}`; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsUpdateBuyoutData, Models.ResultOperationsUpdateBuyoutData>> {
    return this.client.request("PUT", `/pawn_tickets/operations/${encodePathSegment(operationId)}/buyouts`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsUpdateBuyoutData, Models.ResultOperationsUpdateBuyoutData>>;
  }

  createSendRealization(pawnTicketId: string | number, body: { "open_date"?: string; "pawn_goods"?: Array<{ "pawn_good_id"?: number | `${bigint}`; "sale_price"?: string; [key: string]: JsonValue | undefined }>; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsCreateSendRealizationData, Models.ResultOperationsCreateSendRealizationData>> {
    return this.client.request("POST", `/pawn_tickets/${encodePathSegment(pawnTicketId)}/operations/send_realization`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsCreateSendRealizationData, Models.ResultOperationsCreateSendRealizationData>>;
  }

  updateSendRealization(operationId: string | number, body: { "pawn_goods"?: Array<{ "pawn_good_id"?: number | `${bigint}`; "sale_price"?: string; [key: string]: JsonValue | undefined }>; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsUpdateSendRealizationData, Models.ResultOperationsUpdateSendRealizationData>> {
    return this.client.request("PUT", `/pawn_tickets/operations/${encodePathSegment(operationId)}/send_realization`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsUpdateSendRealizationData, Models.ResultOperationsUpdateSendRealizationData>>;
  }

  createSellRealization(pawnTicketId: string | number, body: { "client_id"?: number | `${bigint}`; "open_date"?: string; "payment_method"?: 1 | 2; "bank_detail_id"?: number | `${bigint}`; "pawn_goods": Array<{ "pawn_good_id"?: number | `${bigint}`; "sales_amount"?: string; [key: string]: JsonValue | undefined }>; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsCreateSellRealizationData, Models.ResultOperationsCreateSellRealizationData>> {
    return this.client.request("POST", `/pawn_tickets/${encodePathSegment(pawnTicketId)}/operations/sell_realization`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsCreateSellRealizationData, Models.ResultOperationsCreateSellRealizationData>>;
  }

  updateSellRealization(operationId: string | number, body: { "payment_method"?: 1 | 2; "bank_detail_id"?: number | `${bigint}`; "pawn_goods"?: Array<{ "pawn_good_id"?: number | `${bigint}`; "sales_amount"?: string; [key: string]: JsonValue | undefined }>; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsUpdateSellRealizationData, Models.ResultOperationsUpdateSellRealizationData>> {
    return this.client.request("PUT", `/pawn_tickets/operations/${encodePathSegment(operationId)}/sell_realization`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsUpdateSellRealizationData, Models.ResultOperationsUpdateSellRealizationData>>;
  }

  createWithdraw(pawnTicketId: string | number, pawnGoodId: string | number, body: { "open_date"?: string; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsCreateWithdrawData, Models.ResultOperationsCreateWithdrawData>> {
    return this.client.request("POST", `/pawn_tickets/${encodePathSegment(pawnTicketId)}/pawn_goods/${encodePathSegment(pawnGoodId)}/operations/withdraw`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsCreateWithdrawData, Models.ResultOperationsCreateWithdrawData>>;
  }

  updateWithdraw(operationId: string | number, body: { "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseOperationsUpdateWithdrawData, Models.ResultOperationsUpdateWithdrawData>> {
    return this.client.request("PUT", `/pawn_tickets/operations/${encodePathSegment(operationId)}/withdraw`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseOperationsUpdateWithdrawData, Models.ResultOperationsUpdateWithdrawData>>;
  }
  /** Yield records lazily from the paginated response. */
  async *iterateListPages(options: RequestOptions<Models.OperationsListQuery> = {}): AsyncGenerator<Models.ApiOperation> {
    yield* iteratePages<Models.ApiOperation>(options, async (query) => this.list({ ...options, query }), ["operations"], "page");
  }
}
