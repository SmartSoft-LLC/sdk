import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { iteratePages } from '../runtime.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the pawn goods category. */
export class PawnGoods {
  constructor(private readonly client: RequestClient) {}

  list(options: RequestOptions<Models.PawnGoodsListQuery> = {}): Promise<ApiResponse<Models.ResponsePawnGoodsListData, Models.ResultPawnGoodsListData>> {
    return this.client.request("GET", "/pawn_goods", options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnGoodsListData, Models.ResultPawnGoodsListData>>;
  }

  get(pawnGoodId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponsePawnGoodsGetData, Models.ResultPawnGoodsGetData>> {
    return this.client.request("GET", `/pawn_goods/${encodePathSegment(pawnGoodId)}`, options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnGoodsGetData, Models.ResultPawnGoodsGetData>>;
  }

  update(pawnGoodId: string | number, body: { "category_id"?: number | `${bigint}`; "subcategory_id"?: number | `${bigint}`; "junior_subcategory_id"?: number | `${bigint}`; "name"?: string; "estimate_price"?: number; "storage_id"?: number | `${bigint}`; "serial_number"?: string; "description"?: string; "comment"?: string; "length"?: string; "width"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponsePawnGoodsUpdateData, Models.ResultPawnGoodsUpdateData>> {
    return this.client.request("PATCH", `/pawn_tickets/pawn_goods/${encodePathSegment(pawnGoodId)}`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnGoodsUpdateData, Models.ResultPawnGoodsUpdateData>>;
  }

  updateJewelry(pawnGoodId: string | number, body: { "subcategory_id"?: number | `${bigint}`; "junior_subcategory_id"?: number | `${bigint}`; "name"?: string; "estimate_price"?: number; "storage_id"?: number | `${bigint}`; "uin"?: string; "size"?: number; "manufacturer"?: string; "dm_code"?: 1 | 2; "metal_id"?: number | `${bigint}`; "metal_standart_id"?: number | `${bigint}`; "product_type"?: 1 | 2; "weight"?: number; "weight_inserts"?: number; "estimate_inserts"?: number | `${bigint}`; "color"?: string; "gender"?: 1 | 2 | 3 | 4; "strap_type"?: string; "mechanism"?: 1 | 2 | 3 | 4; "brand"?: string; "description"?: string; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponsePawnGoodsUpdateJewelryData, Models.ResultPawnGoodsUpdateJewelryData>> {
    return this.client.request("PATCH", `/pawn_tickets/pawn_goods/${encodePathSegment(pawnGoodId)}/jewelry`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnGoodsUpdateJewelryData, Models.ResultPawnGoodsUpdateJewelryData>>;
  }

  updateVehicle(pawnGoodId: string | number, body: { "subcategory_id"?: number | `${bigint}`; "junior_subcategory_id"?: number | `${bigint}`; "name"?: string; "estimate_price"?: number; "storage_id"?: number | `${bigint}`; "product_year"?: number | `${bigint}`; "vin"?: string; "body_color"?: string; "reg_number"?: string; "engine_model_number"?: string; "engine_volume"?: number | `${bigint}`; "chassis_number"?: string; "trailer_number"?: string; "mileage"?: number | `${bigint}`; "pts_number"?: string; "pts_issued_by"?: string; "pts_issued_date"?: string; "sts_number"?: string; "sts_issued_by"?: string; "sts_issued_date"?: string; "description"?: string; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponsePawnGoodsUpdateVehicleData, Models.ResultPawnGoodsUpdateVehicleData>> {
    return this.client.request("PATCH", `/pawn_tickets/pawn_goods/${encodePathSegment(pawnGoodId)}/vehicle`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnGoodsUpdateVehicleData, Models.ResultPawnGoodsUpdateVehicleData>>;
  }

  updatePhone(pawnGoodId: string | number, body: { "subcategory_id"?: number | `${bigint}`; "name"?: string; "estimate_price"?: number; "storage_id"?: number | `${bigint}`; "serial_number"?: string; "brand"?: string; "device_model"?: string; "memory_size"?: string; "color"?: string; "ram_size"?: string; "screen_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7; "case_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; "description"?: string; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponsePawnGoodsUpdatePhoneData, Models.ResultPawnGoodsUpdatePhoneData>> {
    return this.client.request("PATCH", `/pawn_tickets/pawn_goods/${encodePathSegment(pawnGoodId)}/phone`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnGoodsUpdatePhoneData, Models.ResultPawnGoodsUpdatePhoneData>>;
  }

  updateTabletEbook(pawnGoodId: string | number, body: { "name"?: string; "estimate_price"?: number; "storage_id"?: number | `${bigint}`; "serial_number"?: string; "brand"?: string; "device_model"?: string; "memory_size"?: string; "sim_slot"?: string; "color"?: string; "ram_size"?: string; "description"?: string; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponsePawnGoodsUpdateTabletEbookData, Models.ResultPawnGoodsUpdateTabletEbookData>> {
    return this.client.request("PATCH", `/pawn_tickets/pawn_goods/${encodePathSegment(pawnGoodId)}/tablet_ebook`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnGoodsUpdateTabletEbookData, Models.ResultPawnGoodsUpdateTabletEbookData>>;
  }

  updateTvVideo(pawnGoodId: string | number, body: { "name"?: string; "estimate_price"?: number; "storage_id"?: number | `${bigint}`; "serial_number"?: string; "brand"?: string; "device_model"?: string; "device_work"?: number | `${bigint}`; "screen_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12>; "case_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6>; "description"?: string; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponsePawnGoodsUpdateTvVideoData, Models.ResultPawnGoodsUpdateTvVideoData>> {
    return this.client.request("PATCH", `/pawn_tickets/pawn_goods/${encodePathSegment(pawnGoodId)}/tv_video`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnGoodsUpdateTvVideoData, Models.ResultPawnGoodsUpdateTvVideoData>>;
  }

  updateWatch(pawnGoodId: string | number, body: { "name"?: string; "estimate_price"?: number; "storage_id"?: number | `${bigint}`; "serial_number"?: string; "brand"?: string; "gender"?: 1 | 2 | 3 | 4; "color"?: string; "strap_type"?: string; "mechanism"?: 1 | 2 | 3 | 4; "device_work"?: 1 | 2; "akb"?: number | `${bigint}`; "screen_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>; "case_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>; "description"?: string; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponsePawnGoodsUpdateWatchData, Models.ResultPawnGoodsUpdateWatchData>> {
    return this.client.request("PATCH", `/pawn_tickets/pawn_goods/${encodePathSegment(pawnGoodId)}/watch`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnGoodsUpdateWatchData, Models.ResultPawnGoodsUpdateWatchData>>;
  }

  updatePhotoEquip(pawnGoodId: string | number, body: { "device_work"?: number | `${bigint}`; "screen_flaws_id"?: Array<number | `${bigint}`>; "case_flaws_id"?: Array<number | `${bigint}`>; "name"?: string; "estimate_price"?: number; "serial_number"?: string; "storage_id"?: number | `${bigint}`; "description"?: string; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponsePawnGoodsUpdatePhotoEquipData, Models.ResultPawnGoodsUpdatePhotoEquipData>> {
    return this.client.request("PATCH", `/pawn_tickets/pawn_goods/${encodePathSegment(pawnGoodId)}/photo_equip`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnGoodsUpdatePhotoEquipData, Models.ResultPawnGoodsUpdatePhotoEquipData>>;
  }

  updatePcComponent(pawnGoodId: string | number, body: { "brand"?: string; "device_model"?: string; "name"?: string; "estimate_price"?: number; "serial_number"?: string; "storage_id"?: number | `${bigint}`; "description"?: string; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponsePawnGoodsUpdatePcComponentData, Models.ResultPawnGoodsUpdatePcComponentData>> {
    return this.client.request("PATCH", `/pawn_tickets/pawn_goods/${encodePathSegment(pawnGoodId)}/pc_component`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnGoodsUpdatePcComponentData, Models.ResultPawnGoodsUpdatePcComponentData>>;
  }

  updateLaptopNetbook(pawnGoodId: string | number, body: { "name"?: string; "estimate_price"?: number; "storage_id"?: number | `${bigint}`; "serial_number"?: string; "device_work"?: 1 | 2; "akb_hours"?: 1 | 2; "keyboard_layout"?: 1 | 2; "screen_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11; "case_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10; "keyboad_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6; "description"?: string; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponsePawnGoodsUpdateLaptopNetbookData, Models.ResultPawnGoodsUpdateLaptopNetbookData>> {
    return this.client.request("PATCH", `/pawn_tickets/pawn_goods/${encodePathSegment(pawnGoodId)}/laptop_netbook`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnGoodsUpdateLaptopNetbookData, Models.ResultPawnGoodsUpdateLaptopNetbookData>>;
  }

  updateHomeAppliance(pawnGoodId: string | number, body: { "name"?: string; "estimate_price"?: number; "storage_id"?: number | `${bigint}`; "serial_number"?: string; "brand"?: string; "model"?: string; "device_work"?: number | `${bigint}`; "useful_life"?: number | `${bigint}`; "warranty"?: number | `${bigint}`; "case_flaws_id"?: Array<number | `${bigint}`>; "description"?: string; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponsePawnGoodsUpdateHomeApplianceData, Models.ResultPawnGoodsUpdateHomeApplianceData>> {
    return this.client.request("PATCH", `/pawn_tickets/pawn_goods/${encodePathSegment(pawnGoodId)}/home_appliance`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnGoodsUpdateHomeApplianceData, Models.ResultPawnGoodsUpdateHomeApplianceData>>;
  }

  updateTool(pawnGoodId: string | number, body: { "name"?: string; "estimate_price"?: number; "storage_id"?: number | `${bigint}`; "serial_number"?: string; "device_type"?: string; "brand"?: string; "device_model"?: string; "power_type"?: string; "battery_voltage"?: string; "description"?: string; "comment"?: string; [key: string]: JsonValue | undefined } | { "name"?: string; "estimate_price"?: number; "storage_id"?: number | `${bigint}`; "serial_number"?: string; "tool_type_id"?: 1 | 2; "brand"?: string; "cartridge_type_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7; "modes"?: string; "power_type_id"?: 1 | 2; "description"?: string; "comment"?: string; [key: string]: JsonValue | undefined } | { "name"?: string; "estimate_price"?: number; "storage_id"?: number | `${bigint}`; "serial_number"?: string; "tool_type_id"?: 1 | 2; "brand"?: string; "device_model"?: string; "disc_diameter"?: string; "power_type"?: string; "grinding_tool_type_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; "description"?: string; "comment"?: string; [key: string]: JsonValue | undefined } | { "name"?: string; "estimate_price"?: number; "storage_id"?: number | `${bigint}`; "serial_number"?: string; "brand"?: string; "description"?: string; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponsePawnGoodsUpdateToolData, Models.ResultPawnGoodsUpdateToolData>> {
    return this.client.request("PATCH", `/pawn_tickets/pawn_goods/${encodePathSegment(pawnGoodId)}/tool`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnGoodsUpdateToolData, Models.ResultPawnGoodsUpdateToolData>>;
  }

  updateClothes(pawnGoodId: string | number, body: { "subcategory_id"?: number | `${bigint}`; "name"?: string; "estimate_price"?: number; "storage_id"?: number | `${bigint}`; "serial_number"?: string; "brand"?: string; "clothes_size"?: string; "shoes_type_id"?: number | `${bigint}`; "description"?: string; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponsePawnGoodsUpdateClothesData, Models.ResultPawnGoodsUpdateClothesData>> {
    return this.client.request("PATCH", `/pawn_tickets/pawn_goods/${encodePathSegment(pawnGoodId)}/clothes`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnGoodsUpdateClothesData, Models.ResultPawnGoodsUpdateClothesData>>;
  }

  updateKidsClothes(pawnGoodId: string | number, body: { "subcategory_id"?: number | `${bigint}`; "name"?: string; "estimate_price"?: number; "storage_id"?: number | `${bigint}`; "serial_number"?: string; "brand"?: string; "clothes_size"?: string; "shoes_type_id"?: number | `${bigint}`; "description"?: string; "comment"?: string; [key: string]: JsonValue | undefined }, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponsePawnGoodsUpdateKidsClothesData, Models.ResultPawnGoodsUpdateKidsClothesData>> {
    return this.client.request("PATCH", `/pawn_tickets/pawn_goods/${encodePathSegment(pawnGoodId)}/kids_clothes`, options.query ?? {}, body, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnGoodsUpdateKidsClothesData, Models.ResultPawnGoodsUpdateKidsClothesData>>;
  }
  /** Yield records lazily from the paginated response. */
  async *iterateListPages(options: RequestOptions<Models.PawnGoodsListQuery> = {}): AsyncGenerator<Models.ApiPawnGood> {
    yield* iteratePages<Models.ApiPawnGood>(options, async (query) => this.list({ ...options, query }), ["pawn_goods"], "page");
  }
}
