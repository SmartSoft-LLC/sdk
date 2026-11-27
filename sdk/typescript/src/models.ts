import type { JsonObject, JsonValue, QueryValue } from './types.js';

export interface ApiToken {
  "token"?: string;
  "expiration_time"?: string;
  "token_type"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiTokenInput {
  "token"?: string;
  "expiration_time"?: string;
  "token_type"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnTicket {
  "id"?: number | string;
  "pawn_chain_id"?: number | string;
  "document_number"?: string;
  "tariff_id"?: number | string | null;
  "loan_amount"?: string;
  "currency_code"?: ApiCurrencyCode | null;
  "duration"?: number | string;
  "paid_percents"?: string;
  "accrued_percent"?: string;
  "open_date"?: string;
  "close_date"?: string | null;
  "end_date"?: string | null;
  "comment"?: string | null;
  "status"?: 1 | 2 | 3 | 4 | 5 | null;
  "workplace_id"?: number | string | null;
  "client_natural_person_id"?: number | string | null;
  "client_legal_person_id"?: number | string | null;
  "entity_id"?: number | string | null;
  "test_operation"?: 0 | 1 | null;
  "pawn_ticket_debt"?: { "percents_to_pay"?: string | 0; "commission_sum"?: string | 0; "sum_debt"?: string | 0; [key: string]: JsonValue | undefined };
  "online_prolongation_url"?: string | null;
  "open_time"?: string;
  "close_time"?: string | null;
  "end_time"?: string | null;
  "grace_period_end_date"?: string | null;
  "grace_period_end_time"?: string | null;
  "UTC"?: string | null;
  "updated_at"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnTicketInput {
  "id"?: number | `${bigint}`;
  "pawn_chain_id"?: number | `${bigint}`;
  "document_number"?: string;
  "tariff_id"?: number | `${bigint}` | null;
  "loan_amount"?: string;
  "currency_code"?: ApiCurrencyCodeInput | null;
  "duration"?: number | `${bigint}`;
  "paid_percents"?: string;
  "accrued_percent"?: string;
  "open_date"?: string;
  "close_date"?: string | null;
  "end_date"?: string | null;
  "comment"?: string | null;
  "status"?: 1 | 2 | 3 | 4 | 5 | null;
  "workplace_id"?: number | `${bigint}` | null;
  "client_natural_person_id"?: number | `${bigint}` | null;
  "client_legal_person_id"?: number | `${bigint}` | null;
  "entity_id"?: number | `${bigint}` | null;
  "test_operation"?: 0 | 1 | null;
  "pawn_ticket_debt"?: { "percents_to_pay"?: string | 0; "commission_sum"?: string | 0; "sum_debt"?: string | 0; [key: string]: JsonValue | undefined };
  "online_prolongation_url"?: string | null;
  "open_time"?: string;
  "close_time"?: string | null;
  "end_time"?: string | null;
  "grace_period_end_date"?: string | null;
  "grace_period_end_time"?: string | null;
  "UTC"?: string | null;
  "updated_at"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGood {
  "id"?: number | string;
  "pawn_id"?: number | string;
  "article"?: number | string;
  "name"?: string;
  "serial_number"?: string | null;
  "estimate_price"?: number | string | null;
  "currency_code"?: ApiCurrencyCode | null;
  "category_id"?: number | string;
  "workplace_id"?: number | string;
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet" | "tv_video" | "photo_equip" | "watch" | "tool" | "clothes" | "kids_clothes" | "pc_component" | "home_appliance" | "laptop_netbook";
  "storage"?: string | null;
  "status"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | null;
  "test_operation"?: 0 | 1 | null;
  "description"?: string | null;
  "comment"?: string | null;
  "images_links"?: Array<ApiImagesLinks> | null;
  "jewelry_extra"?: { "manufacturer"?: string; "uin"?: string; "size"?: number | string; "metal_name"?: string; "metal_standart_name"?: string; "weight"?: number | string; "weight_inserts"?: number | string; "product_type"?: string; "estimate_inserts"?: number | string; "brand"?: string; "color"?: string; "gender"?: string; "strap_type"?: string; "mechanism"?: string; [key: string]: JsonValue | undefined };
  "vehicle_extra"?: { "model"?: string; "product_year"?: number | string; "body_color"?: string; "reg_number"?: string; "vin"?: string; "engine_description"?: string; "engine_volume"?: string; "chassis_number"?: string; "trailer_number"?: string; "pts_number"?: string; "pts_issued_by"?: string; "pts_issued_date"?: string; "sts_number"?: string; "sts_issued_by"?: string; "sts_issued_date"?: string; [key: string]: JsonValue | undefined };
  "phone_extra"?: { "brand"?: string | null; "model"?: string | null; "memory_size"?: string | null; "color"?: string | null; "ram_size"?: string | null; [key: string]: JsonValue | undefined };
  "tablet_extra"?: { "brand"?: string | null; "model"?: string | null; "sim_slot"?: string | null; "memory_size"?: string | null; "color"?: string | null; "ram_size"?: string | null; [key: string]: JsonValue | undefined };
  "tv_extra"?: { "brand"?: string; "model"?: string; "device_work"?: number | string; "screen_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12>; "case_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6>; [key: string]: JsonValue | undefined };
  "photo_equip_extra"?: { "device_work"?: number | string; "screen_flaws_id"?: Array<number | string>; "case_flaws_id"?: Array<number | string>; [key: string]: JsonValue | undefined };
  "pc_extra"?: { "brand"?: string; "model"?: string; [key: string]: JsonValue | undefined };
  "watch_extra"?: { "brand"?: string; "gender"?: string; "color"?: string; "strap_type"?: string; "mechanism"?: string; "device_work"?: number | string; "akb"?: number | string; "screen_flaws_id"?: Array<number | string>; "case_flaws_id"?: Array<number | string>; [key: string]: JsonValue | undefined };
  "clothes_extra"?: { "brand"?: string | null; "clothes_size"?: string | null; "shoes_type_id"?: number | string | null; [key: string]: JsonValue | undefined };
  "kids_clothes_extra"?: { "brand"?: string | null; "clothes_size"?: string | null; [key: string]: JsonValue | undefined };
  "home_appliance_extra"?: { "brand"?: string; "model"?: string; "device_work"?: number | string; "useful_life"?: number | string; "warranty"?: number | string; "case_flaws_id"?: Array<number | string>; [key: string]: JsonValue | undefined };
  "tool_extra"?: { "device_type"?: string; "brand"?: string; "device_model"?: string; "tool_type_id"?: number | string; "disc_diameter"?: string; "cartridge_type_id"?: number | string; "modes"?: number | string; "power_type_id"?: number | string; "power_type"?: string; "battery_voltage"?: string; "grinding_tool_type_id"?: number | string; [key: string]: JsonValue | undefined };
  "laptop_netbook_extra"?: { "device_work"?: number | string; "akb_hours"?: number | string; "keyboard_layout"?: number | string; "screen_condition_id"?: number | string; "case_condition_id"?: number | string; "keyboad_condition_id"?: number | string; [key: string]: JsonValue | undefined };
  "pc_component_extra"?: { "brand": string | null; "model": string | null; [key: string]: JsonValue | undefined };
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodInput {
  "id"?: number | `${bigint}`;
  "pawn_id"?: number | `${bigint}`;
  "article"?: number | `${bigint}`;
  "name"?: string;
  "serial_number"?: string | null;
  "estimate_price"?: number | null;
  "currency_code"?: ApiCurrencyCodeInput | null;
  "category_id"?: number | `${bigint}`;
  "workplace_id"?: number | `${bigint}`;
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet" | "tv_video" | "photo_equip" | "watch" | "tool" | "clothes" | "kids_clothes" | "pc_component" | "home_appliance" | "laptop_netbook";
  "storage"?: string | null;
  "status"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | null;
  "test_operation"?: 0 | 1 | null;
  "description"?: string | null;
  "comment"?: string | null;
  "images_links"?: Array<ApiImagesLinksInput> | null;
  "jewelry_extra"?: { "manufacturer"?: string; "uin"?: string; "size"?: number; "metal_name"?: string; "metal_standart_name"?: string; "weight"?: number; "weight_inserts"?: number; "product_type"?: string; "estimate_inserts"?: number; "brand"?: string; "color"?: string; "gender"?: string; "strap_type"?: string; "mechanism"?: string; [key: string]: JsonValue | undefined };
  "vehicle_extra"?: { "model"?: string; "product_year"?: number | `${bigint}`; "body_color"?: string; "reg_number"?: string; "vin"?: string; "engine_description"?: string; "engine_volume"?: string; "chassis_number"?: string; "trailer_number"?: string; "pts_number"?: string; "pts_issued_by"?: string; "pts_issued_date"?: string; "sts_number"?: string; "sts_issued_by"?: string; "sts_issued_date"?: string; [key: string]: JsonValue | undefined };
  "phone_extra"?: { "brand"?: string | null; "model"?: string | null; "memory_size"?: string | null; "color"?: string | null; "ram_size"?: string | null; [key: string]: JsonValue | undefined };
  "tablet_extra"?: { "brand"?: string | null; "model"?: string | null; "sim_slot"?: string | null; "memory_size"?: string | null; "color"?: string | null; "ram_size"?: string | null; [key: string]: JsonValue | undefined };
  "tv_extra"?: { "brand"?: string; "model"?: string; "device_work"?: number | `${bigint}`; "screen_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12>; "case_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6>; [key: string]: JsonValue | undefined };
  "photo_equip_extra"?: { "device_work"?: number | `${bigint}`; "screen_flaws_id"?: Array<number | `${bigint}`>; "case_flaws_id"?: Array<number | `${bigint}`>; [key: string]: JsonValue | undefined };
  "pc_extra"?: { "brand"?: string; "model"?: string; [key: string]: JsonValue | undefined };
  "watch_extra"?: { "brand"?: string; "gender"?: string; "color"?: string; "strap_type"?: string; "mechanism"?: string; "device_work"?: number | `${bigint}`; "akb"?: number | `${bigint}`; "screen_flaws_id"?: Array<number | `${bigint}`>; "case_flaws_id"?: Array<number | `${bigint}`>; [key: string]: JsonValue | undefined };
  "clothes_extra"?: { "brand"?: string | null; "clothes_size"?: string | null; "shoes_type_id"?: number | `${bigint}` | null; [key: string]: JsonValue | undefined };
  "kids_clothes_extra"?: { "brand"?: string | null; "clothes_size"?: string | null; [key: string]: JsonValue | undefined };
  "home_appliance_extra"?: { "brand"?: string; "model"?: string; "device_work"?: number | `${bigint}`; "useful_life"?: number | `${bigint}`; "warranty"?: number | `${bigint}`; "case_flaws_id"?: Array<number | `${bigint}`>; [key: string]: JsonValue | undefined };
  "tool_extra"?: { "device_type"?: string; "brand"?: string; "device_model"?: string; "tool_type_id"?: number | `${bigint}`; "disc_diameter"?: string; "cartridge_type_id"?: number | `${bigint}`; "modes"?: number | `${bigint}`; "power_type_id"?: number | `${bigint}`; "power_type"?: string; "battery_voltage"?: string; "grinding_tool_type_id"?: number | `${bigint}`; [key: string]: JsonValue | undefined };
  "laptop_netbook_extra"?: { "device_work"?: number | `${bigint}`; "akb_hours"?: number | `${bigint}`; "keyboard_layout"?: number | `${bigint}`; "screen_condition_id"?: number | `${bigint}`; "case_condition_id"?: number | `${bigint}`; "keyboad_condition_id"?: number | `${bigint}`; [key: string]: JsonValue | undefined };
  "pc_component_extra"?: { "brand": string | null; "model": string | null; [key: string]: JsonValue | undefined };
  [key: string]: JsonValue | undefined;
}
export interface ApiOperation {
  "id"?: number | string;
  "elementary_operation"?: { "opening_operation"?: { "id"?: number | string; "pawn_ticket_id"?: number | string; "entity_id"?: number | string; "type_operation"?: string; "payment_method"?: string; "bank_account"?: string; [key: string]: JsonValue | undefined }; "closing_operation"?: { "id"?: number | string; "pawn_ticket_id"?: number | string; "entity_id"?: number | string; "type_operation"?: string; "payment_method"?: string; "bank_account"?: string; "percent"?: number | string; "paid_dept_sum"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined } | null;
  "pawn_chain_id"?: number | string | null;
  "UTC"?: string | null;
  "date"?: string;
  "sum"?: string;
  "workplace_id"?: number | string;
  "account_id"?: number | string;
  "client_natural_person_id"?: number | string | null;
  "client_legal_person_id"?: number | string | null;
  "ad_channel_id"?: number | string | null;
  "test_operation"?: 0 | 1;
  "time"?: string;
  "updated_at"?: string;
  "pawn_good_id"?: number | string | null;
  "comment"?: string | null;
  [key: string]: JsonValue | undefined;
}
export interface ApiOperationInput {
  "id"?: number | `${bigint}`;
  "elementary_operation"?: { "opening_operation"?: { "id"?: number | `${bigint}`; "pawn_ticket_id"?: number | `${bigint}`; "entity_id"?: number | `${bigint}`; "type_operation"?: string; "payment_method"?: string; "bank_account"?: string; [key: string]: JsonValue | undefined }; "closing_operation"?: { "id"?: number | `${bigint}`; "pawn_ticket_id"?: number | `${bigint}`; "entity_id"?: number | `${bigint}`; "type_operation"?: string; "payment_method"?: string; "bank_account"?: string; "percent"?: number | `${bigint}`; "paid_dept_sum"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined } | null;
  "pawn_chain_id"?: number | `${bigint}` | null;
  "UTC"?: string | null;
  "date"?: string;
  "sum"?: string;
  "workplace_id"?: number | `${bigint}`;
  "account_id"?: number | `${bigint}`;
  "client_natural_person_id"?: number | `${bigint}` | null;
  "client_legal_person_id"?: number | `${bigint}` | null;
  "ad_channel_id"?: number | `${bigint}` | null;
  "test_operation"?: 0 | 1;
  "time"?: string;
  "updated_at"?: string;
  "pawn_good_id"?: number | `${bigint}` | null;
  "comment"?: string | null;
  [key: string]: JsonValue | undefined;
}
export interface ApiElementaryOperation {
  "id"?: number | string;
  "pawn_ticket_id"?: number | string | null;
  "pawn_chain_id"?: number | string | null;
  "type_operation"?: "pledge" | "prolongation" | "prolongation_online" | "sale_pledge" | "buyout" | "send_realization" | "sell_realization" | "withdraw";
  "type_sub_operation"?: "repledge" | "dobor" | "sale_pledge" | "part_buyout" | "part_buyout_pawn_good" | null;
  "payment_method"?: "cash" | "bank_transfer";
  "bank_account"?: string | null;
  "date"?: string;
  "UTC"?: string | null;
  "sum"?: string;
  "workplace_id"?: number | string;
  "account_id"?: number | string;
  "entity_id"?: number | string | null;
  "client_natural_person_id"?: number | string | null;
  "client_legal_person_id"?: number | string | null;
  "percent"?: string;
  "paid_debt_sum"?: string;
  "loss"?: string;
  "overprofit"?: string;
  "ad_channel_id"?: number | string | null;
  "test_operation"?: 0 | 1;
  "time"?: string;
  "pawn_good_id"?: number | string | null;
  "comment"?: string | null;
  [key: string]: JsonValue | undefined;
}
export interface ApiElementaryOperationInput {
  "id"?: number | `${bigint}`;
  "pawn_ticket_id"?: number | `${bigint}` | null;
  "pawn_chain_id"?: number | `${bigint}` | null;
  "type_operation"?: "pledge" | "prolongation" | "prolongation_online" | "sale_pledge" | "buyout" | "send_realization" | "sell_realization" | "withdraw";
  "type_sub_operation"?: "repledge" | "dobor" | "sale_pledge" | "part_buyout" | "part_buyout_pawn_good" | null;
  "payment_method"?: "cash" | "bank_transfer";
  "bank_account"?: string | null;
  "date"?: string;
  "UTC"?: string | null;
  "sum"?: string;
  "workplace_id"?: number | `${bigint}`;
  "account_id"?: number | `${bigint}`;
  "entity_id"?: number | `${bigint}` | null;
  "client_natural_person_id"?: number | `${bigint}` | null;
  "client_legal_person_id"?: number | null;
  "percent"?: string;
  "paid_debt_sum"?: string;
  "loss"?: string;
  "overprofit"?: string;
  "ad_channel_id"?: number | `${bigint}` | null;
  "test_operation"?: 0 | 1;
  "time"?: string;
  "pawn_good_id"?: number | `${bigint}` | null;
  "comment"?: string | null;
  [key: string]: JsonValue | undefined;
}
export interface ApiNaturalPerson {
  "id"?: number | string;
  "last_name"?: string;
  "name"?: string;
  "patronymic"?: string;
  "birth_date"?: string;
  "address"?: string;
  "actual_address"?: string;
  "place_of_birth"?: string;
  "phone"?: string;
  "email"?: string;
  "photo_link"?: ApiImagesLinks;
  "nationality"?: number | string;
  "resident"?: 1 | 2;
  "inn"?: string;
  "snils"?: string;
  "additional_info"?: string;
  "warning_message"?: string;
  "loyalty_card_number"?: string;
  "loyalty_card_discount"?: { "discount_lombard"?: number | string; "discount_sell"?: number | string; "discount_sell_realization"?: number | string; [key: string]: JsonValue | undefined };
  "bonuses"?: number | string;
  "ad_channel_id"?: number | string;
  "date_added"?: string;
  "photo_links"?: ApiImagesLinks | null;
  [key: string]: JsonValue | undefined;
}
export interface ApiNaturalPersonInput {
  "id"?: number | `${bigint}`;
  "last_name"?: string;
  "name"?: string;
  "patronymic"?: string;
  "birth_date"?: string;
  "address"?: string;
  "actual_address"?: string;
  "place_of_birth"?: string;
  "phone"?: string;
  "email"?: string;
  "photo_link"?: ApiImagesLinksInput;
  "nationality"?: number | `${bigint}`;
  "resident"?: 1 | 2;
  "inn"?: string;
  "snils"?: string;
  "additional_info"?: string;
  "warning_message"?: string;
  "loyalty_card_number"?: string;
  "loyalty_card_discount"?: { "discount_lombard"?: number | `${bigint}`; "discount_sell"?: number | `${bigint}`; "discount_sell_realization"?: number | `${bigint}`; [key: string]: JsonValue | undefined };
  "bonuses"?: number | `${bigint}`;
  "ad_channel_id"?: number | `${bigint}`;
  "date_added"?: string;
  "photo_links"?: ApiImagesLinksInput | null;
  [key: string]: JsonValue | undefined;
}
export interface ApiLegalPerson {
  "id"?: number | string;
  "name"?: string;
  "legal_address"?: string;
  "phone"?: string;
  "director_fio"?: string;
  "chief_accountant_fio"?: string;
  "inn"?: string;
  "kpp"?: string;
  "ogrn"?: string;
  "okpo"?: string;
  "oktmo"?: string;
  "ad_channel_id"?: number | string;
  "date_added"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiLegalPersonInput {
  "id"?: number | `${bigint}`;
  "name"?: string;
  "legal_address"?: string;
  "phone"?: string;
  "director_fio"?: string;
  "chief_accountant_fio"?: string;
  "inn"?: string;
  "kpp"?: string;
  "ogrn"?: string;
  "okpo"?: string;
  "oktmo"?: string;
  "ad_channel_id"?: number | `${bigint}`;
  "date_added"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiEntity {
  "id"?: number | string;
  "legal_form"?: string;
  "name"?: string;
  "inn"?: string;
  "legal_address"?: string;
  "phone"?: string;
  "director_fio"?: string;
  "chief_accountant_fio"?: string;
  "taxation_system"?: 1 | 2 | 3 | 4;
  "kpp"?: string;
  "ogrn"?: string;
  "okpo"?: string;
  "oktmo"?: string;
  "number_in_lombard_register"?: string;
  "property_insurance_sum"?: string;
  "bank_details"?: Array<ApiBankDetail>;
  [key: string]: JsonValue | undefined;
}
export interface ApiEntityInput {
  "id"?: number | `${bigint}`;
  "legal_form"?: string;
  "name"?: string;
  "inn"?: string;
  "legal_address"?: string;
  "phone"?: string;
  "director_fio"?: string;
  "chief_accountant_fio"?: string;
  "taxation_system"?: 1 | 2 | 3 | 4;
  "kpp"?: string;
  "ogrn"?: string;
  "okpo"?: string;
  "oktmo"?: string;
  "number_in_lombard_register"?: string;
  "property_insurance_sum"?: string;
  "bank_details"?: Array<ApiBankDetailInput>;
  [key: string]: JsonValue | undefined;
}
export interface ApiWorkplace {
  "id"?: number | string;
  "title"?: string;
  "city"?: string;
  "address"?: string;
  "okato"?: string;
  "phone"?: string;
  "state"?: 1 | 2;
  "image_links"?: ApiImagesLinks;
  "timezone"?: string;
  "timezone_utc"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiWorkplaceInput {
  "id"?: number | `${bigint}`;
  "title"?: string;
  "city"?: string;
  "address"?: string;
  "okato"?: string;
  "phone"?: string;
  "state"?: 1 | 2;
  "image_links"?: ApiImagesLinksInput;
  "timezone"?: string;
  "timezone_utc"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiDocument {
  "id"?: number | string;
  "type"?: string;
  "series_number"?: string;
  "issued_by"?: string;
  "issued_date"?: string;
  "code_department"?: string;
  "note"?: string;
  "expiration_date"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiDocumentInput {
  "id"?: number | `${bigint}`;
  "type"?: string;
  "series_number"?: string;
  "issued_by"?: string;
  "issued_date"?: string;
  "code_department"?: string;
  "note"?: string;
  "expiration_date"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiTariff {
  "id"?: number | string;
  "name"?: string;
  "comment"?: string;
  "payment_min_sum"?: number | string;
  "free_days"?: number | string;
  "loyalty_card_allowed"?: boolean;
  "workplaces_id"?: Array<number | string>;
  "status"?: 1 | 2 | 3;
  "option_round_sum_pay"?: string;
  "alert_exceeding_psk"?: boolean;
  "duration_mode"?: string;
  "pawn_period"?: Array<{ "list"?: 2 | 4 | 8; "max"?: number | string; [key: string]: JsonValue | undefined }>;
  "max_pawn_sum"?: string;
  "round_duration"?: Array<{ "title"?: string; "value"?: number | string; [key: string]: JsonValue | undefined }>;
  "min_duration_days"?: number | string;
  "calculation_days"?: number | string;
  "period_calculation"?: Array<{ "duration_pledge"?: string; "sum_pledge"?: string; "value"?: string; [key: string]: JsonValue | undefined }>;
  "grace_period_type"?: string;
  "grace_period_value"?: number | string;
  "grace_period_calculation"?: number | string;
  "grace_period_percents"?: Array<{ "duration_pledge"?: string; "sum_pledge"?: string; "value"?: string; [key: string]: JsonValue | undefined }>;
  "storage_fee"?: string;
  "estimate_cost"?: string;
  "tariff_percents"?: string;
  "specific_services"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiTariffInput {
  "id"?: number | `${bigint}`;
  "name"?: string;
  "comment"?: string;
  "payment_min_sum"?: number;
  "free_days"?: number | `${bigint}`;
  "loyalty_card_allowed"?: boolean;
  "workplaces_id"?: Array<number | `${bigint}`>;
  "status"?: 1 | 2 | 3;
  "option_round_sum_pay"?: string;
  "alert_exceeding_psk"?: boolean;
  "duration_mode"?: string;
  "pawn_period"?: Array<{ "list"?: 2 | 4 | 8; "max"?: number | `${bigint}`; [key: string]: JsonValue | undefined }>;
  "max_pawn_sum"?: string;
  "round_duration"?: Array<{ "title"?: string; "value"?: number | `${bigint}`; [key: string]: JsonValue | undefined }>;
  "min_duration_days"?: number | `${bigint}`;
  "calculation_days"?: number | `${bigint}`;
  "period_calculation"?: Array<{ "duration_pledge"?: string; "sum_pledge"?: string; "value"?: string; [key: string]: JsonValue | undefined }>;
  "grace_period_type"?: string;
  "grace_period_value"?: number | `${bigint}`;
  "grace_period_calculation"?: number | `${bigint}`;
  "grace_period_percents"?: Array<{ "duration_pledge"?: string; "sum_pledge"?: string; "value"?: string; [key: string]: JsonValue | undefined }>;
  "storage_fee"?: string;
  "estimate_cost"?: string;
  "tariff_percents"?: string;
  "specific_services"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiBankDetail {
  "bank_account"?: string;
  "bank_name"?: string;
  "correspondent_account"?: string;
  "bik"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiBankDetailInput {
  "bank_account"?: string;
  "bank_name"?: string;
  "correspondent_account"?: string;
  "bik"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiCategory {
  "id"?: number | string;
  "name"?: string;
  "system_category"?: 0 | 1;
  [key: string]: JsonValue | undefined;
}
export interface ApiCategoryInput {
  "id"?: number | `${bigint}`;
  "name"?: string;
  "system_category"?: 0 | 1;
  [key: string]: JsonValue | undefined;
}
export interface ApiSubcategory {
  "id"?: number | string;
  "name"?: string;
  "system_category"?: 0 | 1;
  [key: string]: JsonValue | undefined;
}
export interface ApiSubcategoryInput {
  "id"?: number | `${bigint}`;
  "name"?: string;
  "system_category"?: 0 | 1;
  [key: string]: JsonValue | undefined;
}
export interface ApiJuniorSubcategory {
  "id"?: number | string;
  "name"?: string;
  "system_category"?: 0 | 1;
  [key: string]: JsonValue | undefined;
}
export interface ApiJuniorSubcategoryInput {
  "id"?: number | `${bigint}`;
  "name"?: string;
  "system_category"?: 0 | 1;
  [key: string]: JsonValue | undefined;
}
export interface ApiAccount {
  "id"?: number | string;
  "login"?: string;
  "full_name"?: string;
  "phone"?: string;
  "inn"?: string;
  "role"?: string;
  "comment"?: string;
  "status"?: 1 | 2 | 3;
  [key: string]: JsonValue | undefined;
}
export interface ApiAccountInput {
  "id"?: number | `${bigint}`;
  "login"?: string;
  "full_name"?: string;
  "phone"?: string;
  "inn"?: string;
  "role"?: string;
  "comment"?: string;
  "status"?: 1 | 2 | 3;
  [key: string]: JsonValue | undefined;
}
export interface ApiImagesLinks {
  "full_size"?: string;
  "preview"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiImagesLinksInput {
  "full_size"?: string;
  "preview"?: string;
  [key: string]: JsonValue | undefined;
}
export type ApiCurrencyCode = "RUB" | "UAH" | "KZT" | "GEL" | "MDL" | "LVL" | "TMM" | "KGS" | "TJS" | "LTL" | "EUR" | "USD" | "AMD";
export type ApiCurrencyCodeInput = "RUB" | "UAH" | "KZT" | "GEL" | "MDL" | "LVL" | "TMM" | "KGS" | "TJS" | "LTL" | "EUR" | "USD" | "AMD";
export interface ApiMetadata {
  "links"?: { "self"?: string; "first"?: string; "previous"?: string; "next"?: string; "last"?: string; [key: string]: JsonValue | undefined };
  "pagination"?: { "page"?: number | string; "count_records"?: number | string; "count_pages"?: number | string; "previous_page"?: number | string; "next_page"?: number | string; "page_size"?: number | string; [key: string]: JsonValue | undefined };
  [key: string]: JsonValue | undefined;
}
export interface ApiMetadataInput {
  "links"?: { "self"?: string; "first"?: string; "previous"?: string; "next"?: string; "last"?: string; [key: string]: JsonValue | undefined };
  "pagination"?: { "page"?: number | `${bigint}`; "count_records"?: number | `${bigint}`; "count_pages"?: number | `${bigint}`; "previous_page"?: number | `${bigint}`; "next_page"?: number | `${bigint}`; "page_size"?: number | `${bigint}`; [key: string]: JsonValue | undefined };
  [key: string]: JsonValue | undefined;
}
export interface ApiAnswerGem {
  "gem_type_id"?: number | string;
  "amount"?: number | string;
  "weight"?: number | string;
  "type_title"?: string;
  "cut_type_title"?: string;
  "color_group_title"?: string;
  "purity_group_title"?: string;
  "measure_unit_title"?: string;
  "gem_estimate_price"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiAnswerGemInput {
  "gem_type_id"?: number | `${bigint}`;
  "amount"?: number | `${bigint}`;
  "weight"?: number;
  "type_title"?: string;
  "cut_type_title"?: string;
  "color_group_title"?: string;
  "purity_group_title"?: string;
  "measure_unit_title"?: string;
  "gem_estimate_price"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiStoragePlaces {
  "id"?: number | string;
  "name"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiStoragePlacesInput {
  "id"?: number | `${bigint}`;
  "name"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiBankCard {
  "id"?: number | string;
  "number"?: string;
  "date_end"?: string;
  "bank_name"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiBankCardInput {
  "id"?: number | `${bigint}`;
  "number"?: string;
  "date_end"?: string;
  "bank_name"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiMetal {
  "metal_id"?: number | string;
  "metal_name"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiMetalInput {
  "metal_id"?: number | `${bigint}`;
  "metal_name"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiMetalStandart {
  "metal_standart_id"?: number | string;
  "metal_standart_code"?: string;
  "metal_standart_name"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiMetalStandartInput {
  "metal_standart_id"?: number | `${bigint}`;
  "metal_standart_code"?: string;
  "metal_standart_name"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiBonusesHistory {
  "data_time_operation"?: string;
  "type_operation"?: string;
  "percent_add"?: string;
  "bonus_addition"?: number | string;
  "bonus_remove"?: number | string;
  "accrued"?: number | string;
  [key: string]: JsonValue | undefined;
}
export interface ApiBonusesHistoryInput {
  "data_time_operation"?: string;
  "type_operation"?: string;
  "percent_add"?: string;
  "bonus_addition"?: number | `${bigint}`;
  "bonus_remove"?: number | `${bigint}`;
  "accrued"?: number | `${bigint}`;
  [key: string]: JsonValue | undefined;
}
export interface ApiAdChannels {
  "ad_channel_id"?: number | string;
  "ad_channel_title"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiAdChannelsInput {
  "ad_channel_id"?: number | `${bigint}`;
  "ad_channel_title"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiDocumentTypes {
  "id"?: number | string;
  "name"?: string;
  "state"?: number | string;
  "system_document_type"?: number | string;
  [key: string]: JsonValue | undefined;
}
export interface ApiDocumentTypesInput {
  "id"?: number | `${bigint}`;
  "name"?: string;
  "state"?: number | `${bigint}`;
  "system_document_type"?: number | `${bigint}`;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodEdit {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number | string;
  "category_id"?: number | string;
  "subcategory_id"?: number | string;
  "junior_subcategory_id"?: number | string;
  "storage_id"?: number | string;
  "width"?: number | string;
  "length"?: number | string;
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodEditInput {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number;
  "category_id"?: number | `${bigint}`;
  "subcategory_id"?: number | `${bigint}`;
  "junior_subcategory_id"?: number | `${bigint}`;
  "storage_id"?: number | `${bigint}`;
  "width"?: number | `${bigint}`;
  "length"?: number | `${bigint}`;
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodJewelryExtra {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | string;
  "subcategory_id"?: number | string;
  "junior_subcategory_id"?: number | string;
  "name"?: string;
  "estimate_price"?: number | string;
  "storage_id"?: number | string;
  "jewelry_extra"?: { "manufacturer"?: string; "uin"?: string; "size"?: number | string; "dm_code"?: 1 | 2; "metal_id"?: number | string; "metal_standart_id"?: number | string; "weight"?: number | string; "weight_inserts"?: number | string; "product_type"?: 1 | 2; "estimate_inserts"?: number | string; "brand"?: string; "color"?: string; "gender"?: 1 | 2 | 3 | 4; "mechanism"?: 1 | 2 | 3 | 4; "strap_type"?: string; "gems"?: ApiGems; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodJewelryExtraInput {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | `${bigint}`;
  "subcategory_id"?: number | `${bigint}`;
  "junior_subcategory_id"?: number | `${bigint}`;
  "name"?: string;
  "estimate_price"?: number;
  "storage_id"?: number | `${bigint}`;
  "jewelry_extra"?: { "manufacturer"?: string; "uin"?: string; "size"?: number; "dm_code"?: 1 | 2; "metal_id"?: number | `${bigint}`; "metal_standart_id"?: number | `${bigint}`; "weight"?: number; "weight_inserts"?: number; "product_type"?: 1 | 2; "estimate_inserts"?: number | `${bigint}`; "brand"?: string; "color"?: string; "gender"?: 1 | 2 | 3 | 4; "mechanism"?: 1 | 2 | 3 | 4; "strap_type"?: string; "gems"?: ApiGemsInput; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodVehicleExtra {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | string;
  "subcategory_id"?: number | string;
  "junior_subcategory_id"?: number | string;
  "name"?: string;
  "estimate_price"?: number | string;
  "storage_id"?: number | string;
  "vehicle_extra"?: { "product_year"?: number | string; "body_color"?: string; "reg_number"?: string; "vin"?: string; "engine_model_number"?: string; "engine_volume"?: number | string; "chassis_number"?: string; "trailer_number"?: string; "mileage"?: number | string; "pts_number"?: string; "pts_issued_by"?: string; "pts_issued_date"?: string; "sts_number"?: string; "sts_issued_by"?: string; "sts_issued_date"?: string; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodVehicleExtraInput {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | `${bigint}`;
  "subcategory_id"?: number | `${bigint}`;
  "junior_subcategory_id"?: number | `${bigint}`;
  "name"?: string;
  "estimate_price"?: number;
  "storage_id"?: number | `${bigint}`;
  "vehicle_extra"?: { "product_year"?: number | `${bigint}`; "body_color"?: string; "reg_number"?: string; "vin"?: string; "engine_model_number"?: string; "engine_volume"?: number | `${bigint}`; "chassis_number"?: string; "trailer_number"?: string; "mileage"?: number | `${bigint}`; "pts_number"?: string; "pts_issued_by"?: string; "pts_issued_date"?: string; "sts_number"?: string; "sts_issued_by"?: string; "sts_issued_date"?: string; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodPhoneExtra {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | string;
  "subcategory_id"?: number | string;
  "junior_subcategory_id"?: number | string;
  "name"?: string;
  "estimate_price"?: number | string;
  "storage_id"?: number | string;
  "phone_extra"?: { "brand"?: string; "device_model"?: string; "memory_size"?: string; "color"?: string; "ram_size"?: string; "screen_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7; "case_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodPhoneExtraInput {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | `${bigint}`;
  "subcategory_id"?: number | `${bigint}`;
  "junior_subcategory_id"?: number | `${bigint}`;
  "name"?: string;
  "estimate_price"?: number;
  "storage_id"?: number | `${bigint}`;
  "phone_extra"?: { "brand"?: string; "device_model"?: string; "memory_size"?: string; "color"?: string; "ram_size"?: string; "screen_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7; "case_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodTabletEbookExtra {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | string;
  "subcategory_id"?: number | string;
  "junior_subcategory_id"?: number | string;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number | string;
  "storage_id"?: number | string;
  "tablet_extra"?: { "brand"?: string; "device_model"?: string; "memory_size"?: string; "sim_slot"?: string; "color"?: string; "ram_size"?: string; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodTabletEbookExtraInput {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | `${bigint}`;
  "subcategory_id"?: number | `${bigint}`;
  "junior_subcategory_id"?: number | `${bigint}`;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number;
  "storage_id"?: number | `${bigint}`;
  "tablet_extra"?: { "brand"?: string; "device_model"?: string; "memory_size"?: string; "sim_slot"?: string; "color"?: string; "ram_size"?: string; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodPhotoEquipExtra {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | string;
  "subcategory_id"?: number | string;
  "junior_subcategory_id"?: number | string;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number | string;
  "storage_id"?: number | string;
  "photo_equip_extra"?: { "device_work"?: number | string; "screen_flaws_id"?: Array<number | string>; "case_flaws_id"?: Array<number | string>; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodPhotoEquipExtraInput {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | `${bigint}`;
  "subcategory_id"?: number | `${bigint}`;
  "junior_subcategory_id"?: number | `${bigint}`;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number;
  "storage_id"?: number | `${bigint}`;
  "photo_equip_extra"?: { "device_work"?: number | `${bigint}`; "screen_flaws_id"?: Array<number | `${bigint}`>; "case_flaws_id"?: Array<number | `${bigint}`>; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodTvVideoExtra {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | string;
  "subcategory_id"?: number | string;
  "junior_subcategory_id"?: number | string;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number | string;
  "storage_id"?: number | string;
  "tv_extra"?: { "brand"?: string; "device_model"?: string; "device_work"?: number | string; "screen_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12>; "case_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6>; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodTvVideoExtraInput {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | `${bigint}`;
  "subcategory_id"?: number | `${bigint}`;
  "junior_subcategory_id"?: number | `${bigint}`;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number;
  "storage_id"?: number | `${bigint}`;
  "tv_extra"?: { "brand"?: string; "device_model"?: string; "device_work"?: number | `${bigint}`; "screen_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12>; "case_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6>; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodWatchExtra {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | string;
  "subcategory_id"?: number | string;
  "junior_subcategory_id"?: number | string;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number | string;
  "storage_id"?: number | string;
  "watch_extra"?: { "brand"?: string; "gender"?: 1 | 2 | 3 | 4; "color"?: string; "strap_type"?: string; "mechanism"?: 1 | 2 | 3 | 4; "device_work"?: 1 | 2; "akb"?: number | string; "screen_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>; "case_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodWatchExtraInput {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | `${bigint}`;
  "subcategory_id"?: number | `${bigint}`;
  "junior_subcategory_id"?: number | `${bigint}`;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number;
  "storage_id"?: number | `${bigint}`;
  "watch_extra"?: { "brand"?: string; "gender"?: 1 | 2 | 3 | 4; "color"?: string; "strap_type"?: string; "mechanism"?: 1 | 2 | 3 | 4; "device_work"?: 1 | 2; "akb"?: number | `${bigint}`; "screen_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>; "case_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodHomeApplianceExtra {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | string;
  "subcategory_id"?: number | string;
  "junior_subcategory_id"?: number | string;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number | string;
  "storage_id"?: number | string;
  "home_appliance_extra"?: { "brand"?: string; "model"?: string; "device_work"?: number | string; "useful_life"?: number | string; "warranty"?: number | string; "case_flaws_id"?: Array<number | string>; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodHomeApplianceExtraInput {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | `${bigint}`;
  "subcategory_id"?: number | `${bigint}`;
  "junior_subcategory_id"?: number | `${bigint}`;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number;
  "storage_id"?: number | `${bigint}`;
  "home_appliance_extra"?: { "brand"?: string; "model"?: string; "device_work"?: number | `${bigint}`; "useful_life"?: number | `${bigint}`; "warranty"?: number | `${bigint}`; "case_flaws_id"?: Array<number | `${bigint}`>; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodToolExtra {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | string;
  "subcategory_id"?: number | string;
  "junior_subcategory_id"?: number | string;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number | string;
  "storage_id"?: number | string;
  "tool_extra"?: { "device_type"?: string; "brand"?: string; "device_model"?: string; "power_type"?: string; "battery_voltage"?: string; [key: string]: JsonValue | undefined } | { "tool_type_id"?: 1 | 2; "brand"?: string; "device_model"?: string; "disc_diameter"?: string; "power_type"?: string; "grinding_tool_type_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; [key: string]: JsonValue | undefined } | { "tool_type_id"?: 1 | 2; "brand"?: string; "cartridge_type_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7; "modes"?: number | string; "power_type_id"?: 1 | 2; [key: string]: JsonValue | undefined } | { "brand"?: string; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodToolExtraInput {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | `${bigint}`;
  "subcategory_id"?: number | `${bigint}`;
  "junior_subcategory_id"?: number | `${bigint}`;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number;
  "storage_id"?: number | `${bigint}`;
  "tool_extra"?: { "device_type"?: string; "brand"?: string; "device_model"?: string; "power_type"?: string; "battery_voltage"?: string; [key: string]: JsonValue | undefined } | { "tool_type_id"?: 1 | 2; "brand"?: string; "device_model"?: string; "disc_diameter"?: string; "power_type"?: string; "grinding_tool_type_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; [key: string]: JsonValue | undefined } | { "tool_type_id"?: 1 | 2; "brand"?: string; "cartridge_type_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7; "modes"?: number | `${bigint}`; "power_type_id"?: 1 | 2; [key: string]: JsonValue | undefined } | { "brand"?: string; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodPcComponentExtra {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | string;
  "subcategory_id"?: number | string;
  "junior_subcategory_id"?: number | string;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number | string;
  "storage_id"?: number | string;
  "pc_extra"?: { "brand"?: string; "device_model"?: string; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodPcComponentExtraInput {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | `${bigint}`;
  "subcategory_id"?: number | `${bigint}`;
  "junior_subcategory_id"?: number | `${bigint}`;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number;
  "storage_id"?: number | `${bigint}`;
  "pc_extra"?: { "brand"?: string; "device_model"?: string; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodClothesExtra {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | string;
  "subcategory_id"?: number | string;
  "junior_subcategory_id"?: number | string;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number | string;
  "storage_id"?: number | string;
  "clothes_extra"?: { "brand"?: string; "clothes_size"?: string; "shoes_type_id"?: number | string; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodClothesExtraInput {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | `${bigint}`;
  "subcategory_id"?: number | `${bigint}`;
  "junior_subcategory_id"?: number | `${bigint}`;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number;
  "storage_id"?: number | `${bigint}`;
  "clothes_extra"?: { "brand"?: string; "clothes_size"?: string; "shoes_type_id"?: number | `${bigint}`; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodKidsClothesExtra {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | string;
  "subcategory_id"?: number | string;
  "junior_subcategory_id"?: number | string;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number | string;
  "storage_id"?: number | string;
  "kids_clothes_extra"?: { "brand"?: string; "clothes_size"?: string; "shoes_type_id"?: number | string; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodKidsClothesExtraInput {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | `${bigint}`;
  "subcategory_id"?: number | `${bigint}`;
  "junior_subcategory_id"?: number | `${bigint}`;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number;
  "storage_id"?: number | `${bigint}`;
  "kids_clothes_extra"?: { "brand"?: string; "clothes_size"?: string; "shoes_type_id"?: number | `${bigint}`; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodLaptopExtra {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | string;
  "subcategory_id"?: number | string;
  "junior_subcategory_id"?: number | string;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number | string;
  "storage_id"?: number | string;
  "laptop_netbook_extra"?: { "device_work"?: 1 | 2; "akb_hours"?: 1 | 2; "keyboard_layout"?: 1 | 2; "screen_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11; "case_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10; "keyboad_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPawnGoodLaptopExtraInput {
  "type"?: "other" | "jewelry" | "vehicle" | "mobile" | "tablet_ebook" | "photo_equip" | "tv_video" | "watch" | "home_appliance" | "tool" | "pc_component" | "clothes" | "kids_clothes" | "laptop_netbook";
  "category_id"?: number | `${bigint}`;
  "subcategory_id"?: number | `${bigint}`;
  "junior_subcategory_id"?: number | `${bigint}`;
  "name"?: string;
  "serial_number"?: string;
  "estimate_price"?: number;
  "storage_id"?: number | `${bigint}`;
  "laptop_netbook_extra"?: { "device_work"?: 1 | 2; "akb_hours"?: 1 | 2; "keyboard_layout"?: 1 | 2; "screen_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11; "case_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10; "keyboad_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6; [key: string]: JsonValue | undefined };
  "description"?: string;
  "comment"?: string;
  [key: string]: JsonValue | undefined;
}
export type ApiGems = Array<ApiPreciousGem | ApiMiddlePreciousGem | ApiNonePreciousGem>;
export type ApiGemsInput = Array<ApiPreciousGemInput | ApiMiddlePreciousGemInput | ApiNonePreciousGemInput>;
export interface ApiPreciousGem {
  "gem_type_id"?: number | string;
  "amount"?: number | string;
  "weight"?: number | string;
  "type_id"?: 2 | 3 | 4 | 5 | 6 | 7;
  "cut_type_id"?: number | string;
  "color_group_id"?: number | string;
  "purity_group_id"?: number | string;
  "measure_unit_id"?: number | string;
  "gem_estimate_price"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPreciousGemInput {
  "gem_type_id"?: number | `${bigint}`;
  "amount"?: number | `${bigint}`;
  "weight"?: number;
  "type_id"?: 2 | 3 | 4 | 5 | 6 | 7;
  "cut_type_id"?: number | `${bigint}`;
  "color_group_id"?: number | `${bigint}`;
  "purity_group_id"?: number | `${bigint}`;
  "measure_unit_id"?: number | `${bigint}`;
  "gem_estimate_price"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiMiddlePreciousGem {
  "gem_type_id"?: number | string;
  "amount"?: number | string;
  "weight"?: number | string;
  "type_id"?: 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23;
  "cut_type"?: string;
  "color_group"?: string;
  "purity_group"?: string;
  "measure_unit_id"?: number | string;
  "gem_estimate_price"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiMiddlePreciousGemInput {
  "gem_type_id"?: number | `${bigint}`;
  "amount"?: number | `${bigint}`;
  "weight"?: number;
  "type_id"?: 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23;
  "cut_type"?: string;
  "color_group"?: string;
  "purity_group"?: string;
  "measure_unit_id"?: number | `${bigint}`;
  "gem_estimate_price"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiNonePreciousGem {
  "gem_type_id"?: number | string;
  "amount"?: number | string;
  "weight"?: number | string;
  "type_id"?: 24 | 25 | 26 | 27;
  [key: string]: JsonValue | undefined;
}
export interface ApiNonePreciousGemInput {
  "gem_type_id"?: number | `${bigint}`;
  "amount"?: number | `${bigint}`;
  "weight"?: number;
  "type_id"?: 24 | 25 | 26 | 27;
  [key: string]: JsonValue | undefined;
}
export interface ApiDocumentEdit {
  "document_type": number | string;
  "series_number": string;
  "issued_by"?: string;
  "issued_date"?: string;
  "code_deelementaryment"?: string;
  "note"?: string;
  "expiration_date"?: string | null;
  [key: string]: JsonValue | undefined;
}
export interface ApiDocumentEditInput {
  "document_type": number | `${bigint}`;
  "series_number": string;
  "issued_by"?: string;
  "issued_date"?: string;
  "code_deelementaryment"?: string;
  "note"?: string;
  "expiration_date"?: string | null;
  [key: string]: JsonValue | undefined;
}
export interface ApiBankCardEdit {
  "bank_card_number": string;
  "bank_card_date_end": string;
  "bank_name"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiBankCardEditInput {
  "bank_card_number": string;
  "bank_card_date_end": string;
  "bank_name"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiNaturalPersonEdit {
  "name": string;
  "last_name": string;
  "patronymic"?: string;
  "nationality": string;
  "resident": 1 | 2;
  "birth_date": string;
  "registered_city": string;
  "street": string;
  "house": string;
  "appartment"?: string;
  "place_of_birth"?: string;
  "actual_address"?: string;
  "actual_address_with_registration"?: 1 | 0;
  "phone"?: string;
  "email"?: string;
  "gender"?: 1 | 2;
  "inn"?: string;
  "iin"?: string;
  "iin_date_issued"?: string;
  "snils"?: string;
  "about"?: string;
  "warning_message"?: string;
  "type_loyalty_card"?: number | string;
  "number_loyalty_card"?: string;
  "barcode_loyalty_card"?: string;
  "documents"?: Array<ApiDocumentEdit>;
  "ad_channel_id"?: number | string;
  [key: string]: JsonValue | undefined;
}
export interface ApiNaturalPersonEditInput {
  "name": string;
  "last_name": string;
  "patronymic"?: string;
  "nationality": string;
  "resident": 1 | 2;
  "birth_date": string;
  "registered_city": string;
  "street": string;
  "house": string;
  "appartment"?: string;
  "place_of_birth"?: string;
  "actual_address"?: string;
  "actual_address_with_registration"?: 1 | 0;
  "phone"?: string;
  "email"?: string;
  "gender"?: 1 | 2;
  "inn"?: string;
  "iin"?: string;
  "iin_date_issued"?: string;
  "snils"?: string;
  "about"?: string;
  "warning_message"?: string;
  "type_loyalty_card"?: number | `${bigint}`;
  "number_loyalty_card"?: string;
  "barcode_loyalty_card"?: string;
  "documents"?: Array<ApiDocumentEditInput>;
  "ad_channel_id"?: number | `${bigint}`;
  [key: string]: JsonValue | undefined;
}
export interface ApiLegalPersonEdit {
  "legal_form": string;
  "legal_name": string;
  "country": string;
  "registered_city": string;
  "street": string;
  "house": string;
  "building_number"?: string;
  "apartment"?: string;
  "post_index"?: string;
  "actual_address"?: string;
  "actual_address_with_registration"?: 0 | 1;
  "phone"?: string;
  "director"?: string;
  "accountant"?: string;
  "email"?: string;
  "inn"?: string;
  "bin"?: string;
  "kpp"?: string;
  "ogrn"?: string;
  "okpo"?: string;
  "oktmo"?: string;
  "ad_channel_id"?: number | string;
  "about"?: string;
  "warning_message"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiLegalPersonEditInput {
  "legal_form": string;
  "legal_name": string;
  "country": string;
  "registered_city": string;
  "street": string;
  "house": string;
  "building_number"?: string;
  "apartment"?: string;
  "post_index"?: string;
  "actual_address"?: string;
  "actual_address_with_registration"?: 0 | 1;
  "phone"?: string;
  "director"?: string;
  "accountant"?: string;
  "email"?: string;
  "inn"?: string;
  "bin"?: string;
  "kpp"?: string;
  "ogrn"?: string;
  "okpo"?: string;
  "oktmo"?: string;
  "ad_channel_id"?: number | `${bigint}`;
  "about"?: string;
  "warning_message"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiOther {
  "pawn_ticket_id"?: number | string;
  "operation_id"?: number | string;
  "pawn_goods_sale"?: Array<{ "pawn_good_id"?: number | string; "sale_price"?: string; [key: string]: JsonValue | undefined }>;
  "pawn_goods_sell"?: Array<{ "pawn_good_id"?: number | string; "sales_amount"?: string; [key: string]: JsonValue | undefined }>;
  "pawn_good_id"?: number | string;
  "client_id"?: number | string;
  "document_id"?: number | string;
  "workplace_id"?: number | string;
  "tariff_id"?: number | string;
  "entity_id"?: number | string;
  "duration"?: number | string;
  "price"?: number | string;
  "price_add"?: number | string;
  "sum_percent_pay"?: number | string;
  "sum_partial_buyout"?: number | string;
  "sum_buyout"?: number | string;
  "sum_bonus_pay"?: number | string;
  "payment_method"?: 1 | 2;
  "payment_method_close"?: 1 | 2;
  "bank_detail_id"?: number | string;
  "bank_detail_close_id"?: number | string;
  "comment"?: string;
  "open_date"?: string;
  "bank_card_id"?: number | string;
  "ad_channel_id"?: number | string;
  "test_operation"?: 0 | 1;
  "gem_id"?: number | string;
  "storage_places_id"?: number | string;
  "dm_code"?: 1 | 2;
  "metal_id"?: number | string;
  "metal_standart_id"?: number | string;
  "natural_person_id"?: number | string;
  "legal_person_id"?: number | string;
  "settings_difference"?: 0 | 1;
  "page"?: number | string;
  "limit"?: number | string;
  [key: string]: JsonValue | undefined;
}
export interface ApiOtherInput {
  "pawn_ticket_id"?: number | `${bigint}`;
  "operation_id"?: number | `${bigint}`;
  "pawn_goods_sale"?: Array<{ "pawn_good_id"?: number | `${bigint}`; "sale_price"?: string; [key: string]: JsonValue | undefined }>;
  "pawn_goods_sell"?: Array<{ "pawn_good_id"?: number | `${bigint}`; "sales_amount"?: string; [key: string]: JsonValue | undefined }>;
  "pawn_good_id"?: number | `${bigint}`;
  "client_id"?: number | `${bigint}`;
  "document_id"?: number | `${bigint}`;
  "workplace_id"?: number | `${bigint}`;
  "tariff_id"?: number | `${bigint}`;
  "entity_id"?: number | `${bigint}`;
  "duration"?: number | `${bigint}`;
  "price"?: number;
  "price_add"?: number;
  "sum_percent_pay"?: number;
  "sum_partial_buyout"?: number;
  "sum_buyout"?: number;
  "sum_bonus_pay"?: number | `${bigint}`;
  "payment_method"?: 1 | 2;
  "payment_method_close"?: 1 | 2;
  "bank_detail_id"?: number | `${bigint}`;
  "bank_detail_close_id"?: number | `${bigint}`;
  "comment"?: string;
  "open_date"?: string;
  "bank_card_id"?: number | `${bigint}`;
  "ad_channel_id"?: number | `${bigint}`;
  "test_operation"?: 0 | 1;
  "gem_id"?: number | `${bigint}`;
  "storage_places_id"?: number | `${bigint}`;
  "dm_code"?: 1 | 2;
  "metal_id"?: number | `${bigint}`;
  "metal_standart_id"?: number | `${bigint}`;
  "natural_person_id"?: number | `${bigint}`;
  "legal_person_id"?: number | `${bigint}`;
  "settings_difference"?: 0 | 1;
  "page"?: number | `${bigint}`;
  "limit"?: number | `${bigint}`;
  [key: string]: JsonValue | undefined;
}
export interface ApiGood {
  "id"?: number | string;
  "public_id"?: number | string | null;
  "pawn_good_id"?: number | string | null;
  "name"?: string | null;
  "serial_number"?: string | null;
  "buy_price"?: number | string | null;
  "sold_price"?: number | string;
  "profit"?: number | string | null;
  "sale_price"?: number | string | null;
  "reward_price"?: number | string | null;
  "category_id"?: number | string | null;
  "status"?: number | string | null;
  "status_date"?: string | null;
  "workplace_id"?: number | string | null;
  "entity_id"?: number | string | null;
  "client_id"?: number | string | null;
  "repair_price"?: number | string | null;
  "comment"?: string | null;
  "specification"?: string | null;
  "description"?: string | null;
  "test_operation"?: number | string;
  "gtin_code"?: string | null;
  "images_links"?: Array<ApiImagesLinks>;
  "jewelry_extra"?: { "manufacter"?: string; "uin"?: string; "dm_code"?: number | string; "size"?: number | string; "metal_name"?: string; "metal_standart_name"?: string; "weight"?: number | string; "weight_inserts"?: number | string; "product_type"?: string; "estimate_inserts"?: number | string; "gems"?: Array<ApiPreciousGemGoods | ApiMiddlePreciousGemGoods | ApiNonePreciousGemGoods>; "brand"?: string; "color"?: string; "gender"?: string; "strap_type"?: string; "mechanism"?: string; [key: string]: JsonValue | undefined };
  "vehicle_extra"?: { "model"?: string; "product_year"?: number | string; "body_color"?: string; "reg_number"?: string; "vin"?: string; "engine_model_number"?: string; "engine_volume"?: string; "chassis_number"?: string; "trailer_number"?: string; "mileage"?: number | string; "pts_number"?: string; "pts_issued_by"?: string; "pts_issued_date"?: string; "sts_number"?: string; "sts_issued_by"?: string; "sts_issued_date"?: string; [key: string]: JsonValue | undefined };
  "phone_extra"?: { "brand"?: string | null; "device_model"?: string | null; "memory_size"?: string | null; "color"?: string | null; "ram_size"?: string | null; "screen_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | null; "case_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | null; [key: string]: JsonValue | undefined };
  "tablet_extra"?: { "brand"?: string | null; "device_model"?: string | null; "sim_slot"?: string | null; "memory_size"?: string | null; "color"?: string | null; "ram_size"?: string | null; [key: string]: JsonValue | undefined };
  "tv_extra"?: { "brand"?: string | null; "model"?: string | null; "device_work"?: number | string | null; "screen_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12> | null; "case_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6> | null; [key: string]: JsonValue | undefined };
  "photo_equip_extra"?: { "device_work"?: number | string; "screen_flaws_id"?: Array<number | string>; "case_flaws_id"?: Array<number | string>; [key: string]: JsonValue | undefined };
  "pc_extra"?: { "brand"?: string; "model"?: string; [key: string]: JsonValue | undefined };
  "watch_extra"?: { "brand"?: string; "gender"?: string; "color"?: string; "strap_type"?: string; "mechanism"?: string; "device_work"?: number | string; "akb"?: number | string; "screen_flaws_id"?: Array<number | string>; "case_flaws_id"?: Array<number | string>; [key: string]: JsonValue | undefined };
  "clothes_extra"?: { "brand"?: string | null; "clothes_size"?: string | null; "shoes_type_id"?: number | string | null; [key: string]: JsonValue | undefined };
  "kids_clothes_extra"?: { "brand"?: string | null; "clothes_size"?: string | null; [key: string]: JsonValue | undefined };
  "home_appliance_extra"?: { "brand"?: string | null; "model"?: string | null; "device_work"?: number | string | null; "useful_life"?: number | string | null; "warranty"?: number | string | null; "case_flaws_id"?: Array<number | string> | null; [key: string]: JsonValue | undefined };
  "tool_extra"?: { "device_type"?: string | null; "brand"?: string | null; "device_model"?: string | null; "tool_type_id"?: number | string | null; "disc_diameter"?: string | null; "power_type"?: string | null; "battery_voltage"?: string | null; "grinding_tool_type_id"?: number | string | null; "model"?: string | null; "cartridge_type_id"?: number | string | null; "power_type_id"?: number | string | null; "modes"?: number | string | null; [key: string]: JsonValue | undefined };
  "status_time"?: string | null;
  "pc_component_extra"?: { "brand": string | null; "model": string | null; [key: string]: JsonValue | undefined };
  [key: string]: JsonValue | undefined;
}
export interface ApiGoodInput {
  "id"?: number | `${bigint}`;
  "public_id"?: number | `${bigint}` | null;
  "pawn_good_id"?: number | `${bigint}` | null;
  "name"?: string | null;
  "serial_number"?: string | null;
  "buy_price"?: number | null;
  "sold_price"?: number;
  "profit"?: number | null;
  "sale_price"?: number | null;
  "reward_price"?: number | null;
  "category_id"?: number | `${bigint}` | null;
  "status"?: number | `${bigint}` | null;
  "status_date"?: string | null;
  "workplace_id"?: number | `${bigint}` | null;
  "entity_id"?: number | `${bigint}` | null;
  "client_id"?: number | `${bigint}` | null;
  "repair_price"?: number | null;
  "comment"?: string | null;
  "specification"?: string | null;
  "description"?: string | null;
  "test_operation"?: number | `${bigint}`;
  "gtin_code"?: string | null;
  "images_links"?: Array<ApiImagesLinksInput>;
  "jewelry_extra"?: { "manufacter"?: string; "uin"?: string; "dm_code"?: number | `${bigint}`; "size"?: number; "metal_name"?: string; "metal_standart_name"?: string; "weight"?: number; "weight_inserts"?: number; "product_type"?: string; "estimate_inserts"?: number; "gems"?: Array<ApiPreciousGemGoodsInput | ApiMiddlePreciousGemGoodsInput | ApiNonePreciousGemGoodsInput>; "brand"?: string; "color"?: string; "gender"?: string; "strap_type"?: string; "mechanism"?: string; [key: string]: JsonValue | undefined };
  "vehicle_extra"?: { "model"?: string; "product_year"?: number | `${bigint}`; "body_color"?: string; "reg_number"?: string; "vin"?: string; "engine_model_number"?: string; "engine_volume"?: string; "chassis_number"?: string; "trailer_number"?: string; "mileage"?: number; "pts_number"?: string; "pts_issued_by"?: string; "pts_issued_date"?: string; "sts_number"?: string; "sts_issued_by"?: string; "sts_issued_date"?: string; [key: string]: JsonValue | undefined };
  "phone_extra"?: { "brand"?: string | null; "device_model"?: string | null; "memory_size"?: string | null; "color"?: string | null; "ram_size"?: string | null; "screen_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | null; "case_condition_id"?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | null; [key: string]: JsonValue | undefined };
  "tablet_extra"?: { "brand"?: string | null; "device_model"?: string | null; "sim_slot"?: string | null; "memory_size"?: string | null; "color"?: string | null; "ram_size"?: string | null; [key: string]: JsonValue | undefined };
  "tv_extra"?: { "brand"?: string | null; "model"?: string | null; "device_work"?: number | `${bigint}` | null; "screen_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12> | null; "case_flaws_id"?: Array<1 | 2 | 3 | 4 | 5 | 6> | null; [key: string]: JsonValue | undefined };
  "photo_equip_extra"?: { "device_work"?: number | `${bigint}`; "screen_flaws_id"?: Array<number | `${bigint}`>; "case_flaws_id"?: Array<number | `${bigint}`>; [key: string]: JsonValue | undefined };
  "pc_extra"?: { "brand"?: string; "model"?: string; [key: string]: JsonValue | undefined };
  "watch_extra"?: { "brand"?: string; "gender"?: string; "color"?: string; "strap_type"?: string; "mechanism"?: string; "device_work"?: number | `${bigint}`; "akb"?: number | `${bigint}`; "screen_flaws_id"?: Array<number | `${bigint}`>; "case_flaws_id"?: Array<number | `${bigint}`>; [key: string]: JsonValue | undefined };
  "clothes_extra"?: { "brand"?: string | null; "clothes_size"?: string | null; "shoes_type_id"?: number | `${bigint}` | null; [key: string]: JsonValue | undefined };
  "kids_clothes_extra"?: { "brand"?: string | null; "clothes_size"?: string | null; [key: string]: JsonValue | undefined };
  "home_appliance_extra"?: { "brand"?: string | null; "model"?: string | null; "device_work"?: number | `${bigint}` | null; "useful_life"?: number | `${bigint}` | null; "warranty"?: number | `${bigint}` | null; "case_flaws_id"?: Array<number | `${bigint}`> | null; [key: string]: JsonValue | undefined };
  "tool_extra"?: { "device_type"?: string | null; "brand"?: string | null; "device_model"?: string | null; "tool_type_id"?: number | `${bigint}` | null; "disc_diameter"?: string | null; "power_type"?: string | null; "battery_voltage"?: string | null; "grinding_tool_type_id"?: number | `${bigint}` | null; "model"?: string | null; "cartridge_type_id"?: number | `${bigint}` | null; "power_type_id"?: number | `${bigint}` | null; "modes"?: number | `${bigint}` | null; [key: string]: JsonValue | undefined };
  "status_time"?: string | null;
  "pc_component_extra"?: { "brand": string | null; "model": string | null; [key: string]: JsonValue | undefined };
  [key: string]: JsonValue | undefined;
}
export interface ApiNaturalPersonGoods {
  "id"?: number | string;
  [key: string]: JsonValue | undefined;
}
export interface ApiNaturalPersonGoodsInput {
  "id"?: number | `${bigint}`;
  [key: string]: JsonValue | undefined;
}
export interface ApiLegalPersonGoods {
  "id"?: number | string;
  [key: string]: JsonValue | undefined;
}
export interface ApiLegalPersonGoodsInput {
  "id"?: number | `${bigint}`;
  [key: string]: JsonValue | undefined;
}
export interface ApiContract {
  "id"?: number | string;
  "type"?: number | string;
  "status"?: number | string;
  "document_number"?: string | null;
  "currency_code"?: string | null;
  "open_date"?: string | null;
  "sale_price"?: number | string | null;
  "reward"?: number | string | null;
  "buy_price"?: number | string | null;
  "profit"?: number | string | null;
  "sale_pledge_summ"?: number | string | null;
  "repair_price"?: number | string | null;
  "entity_id"?: number | string | null;
  "comment"?: string | null;
  "workplace_ids"?: Array<number | string | null> | Record<string, number | string | null>;
  "open_time"?: string | null;
  [key: string]: JsonValue | undefined;
}
export interface ApiContractInput {
  "id"?: number | `${bigint}`;
  "type"?: number | `${bigint}`;
  "status"?: number | `${bigint}`;
  "document_number"?: string | null;
  "currency_code"?: string | null;
  "open_date"?: string | null;
  "sale_price"?: number | null;
  "reward"?: number | null;
  "buy_price"?: number | null;
  "profit"?: number | null;
  "sale_pledge_summ"?: number | null;
  "repair_price"?: number | null;
  "entity_id"?: number | `${bigint}` | null;
  "comment"?: string | null;
  "workplace_ids"?: Array<number | `${bigint}` | null> | Record<string, number | `${bigint}` | null>;
  "open_time"?: string | null;
  [key: string]: JsonValue | undefined;
}
export interface ApiPreciousGemGoods {
  "gem_type_id"?: number | string;
  "amount"?: number | string;
  "weight"?: number | string;
  "type_id"?: number | string;
  "cut_type_id"?: number | string;
  "color_group_id"?: number | string;
  "purity_group_id"?: number | string;
  "measure_unit_id"?: number | string;
  "gem_estimate_price"?: number | string;
  [key: string]: JsonValue | undefined;
}
export interface ApiPreciousGemGoodsInput {
  "gem_type_id"?: number | `${bigint}`;
  "amount"?: number | `${bigint}`;
  "weight"?: number;
  "type_id"?: number | `${bigint}`;
  "cut_type_id"?: number | `${bigint}`;
  "color_group_id"?: number | `${bigint}`;
  "purity_group_id"?: number | `${bigint}`;
  "measure_unit_id"?: number | `${bigint}`;
  "gem_estimate_price"?: number;
  [key: string]: JsonValue | undefined;
}
export interface ApiMiddlePreciousGemGoods {
  "gem_type_id"?: number | string;
  "amount"?: number | string;
  "weight"?: number | string;
  "type_id"?: 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23;
  "cut_type"?: string;
  "color_group"?: string;
  "purity_group"?: string;
  "measure_unit_id"?: number | string;
  "gem_estimate_price"?: number | string;
  [key: string]: JsonValue | undefined;
}
export interface ApiMiddlePreciousGemGoodsInput {
  "gem_type_id"?: number | `${bigint}`;
  "amount"?: number | `${bigint}`;
  "weight"?: number;
  "type_id"?: 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23;
  "cut_type"?: string;
  "color_group"?: string;
  "purity_group"?: string;
  "measure_unit_id"?: number | `${bigint}`;
  "gem_estimate_price"?: number;
  [key: string]: JsonValue | undefined;
}
export interface ApiNonePreciousGemGoods {
  "gem_type_id"?: number | string;
  "amount"?: number | string;
  "weight"?: number | string;
  "type_id"?: 24 | 25 | 26 | 27;
  [key: string]: JsonValue | undefined;
}
export interface ApiNonePreciousGemGoodsInput {
  "gem_type_id"?: number | `${bigint}`;
  "amount"?: number | `${bigint}`;
  "weight"?: number;
  "type_id"?: 24 | 25 | 26 | 27;
  [key: string]: JsonValue | undefined;
}
export interface ApiClothesExtra {
  "brand"?: string;
  "clothes_size"?: string;
  "shoes_type_id"?: number | string;
  [key: string]: JsonValue | undefined;
}
export interface ApiClothesExtraInput {
  "brand"?: string;
  "clothes_size"?: string;
  "shoes_type_id"?: number | `${bigint}`;
  [key: string]: JsonValue | undefined;
}
export interface ApiKidsClothesExtra {
  "brand"?: string;
  "clothes_size"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiKidsClothesExtraInput {
  "brand"?: string;
  "clothes_size"?: string;
  [key: string]: JsonValue | undefined;
}
export interface ApiHomeApplianceExtra {
  "brand"?: string;
  "model"?: string;
  "device_work"?: number | string;
  "useful_life"?: number | string;
  "warranty"?: number | string;
  "case_flaws_id"?: Array<number | string>;
  [key: string]: JsonValue | undefined;
}
export interface ApiHomeApplianceExtraInput {
  "brand"?: string;
  "model"?: string;
  "device_work"?: number | `${bigint}`;
  "useful_life"?: number | `${bigint}`;
  "warranty"?: number | `${bigint}`;
  "case_flaws_id"?: Array<number | `${bigint}`>;
  [key: string]: JsonValue | undefined;
}
export interface ApiToolExtra {
  "device_type"?: string;
  "brand"?: string;
  "device_model"?: string;
  "tool_type_id"?: number | string;
  "disc_diameter"?: string;
  "power_type"?: string;
  "battery_voltage"?: string;
  "grinding_tool_type_id"?: number | string;
  "cartridge_type_id"?: number | string;
  "modes"?: number | string;
  "power_type_id"?: number | string;
  [key: string]: JsonValue | undefined;
}
export interface ApiToolExtraInput {
  "device_type"?: string;
  "brand"?: string;
  "device_model"?: string;
  "tool_type_id"?: number | `${bigint}`;
  "disc_diameter"?: string;
  "power_type"?: string;
  "battery_voltage"?: string;
  "grinding_tool_type_id"?: number | `${bigint}`;
  "cartridge_type_id"?: number | `${bigint}`;
  "modes"?: number | `${bigint}`;
  "power_type_id"?: number | `${bigint}`;
  [key: string]: JsonValue | undefined;
}
export interface ApiExchangeValidationIssue {
  "field"?: string;
  "message": string | Array<string>;
  [key: string]: JsonValue | undefined;
}
export interface ApiExchangeValidationIssueInput {
  "field"?: string;
  "message": string | Array<string>;
  [key: string]: JsonValue | undefined;
}
export interface ApiExchangeValidationError {
  "status": false;
  "http_code": 412;
  "error": ApiExchangeValidationIssue | Array<ApiExchangeValidationIssue>;
  [key: string]: JsonValue | undefined;
}
export interface ApiExchangeValidationErrorInput {
  "status": false;
  "http_code": 412;
  "error": ApiExchangeValidationIssueInput | Array<ApiExchangeValidationIssueInput>;
  [key: string]: JsonValue | undefined;
}
export interface ApiGoodsValidationError {
  "status": false;
  "http_code": 412;
  "error": { "message": string; [key: string]: JsonValue | undefined };
  [key: string]: JsonValue | undefined;
}
export interface ApiGoodsValidationErrorInput {
  "status": false;
  "http_code": 412;
  "error": { "message": string; [key: string]: JsonValue | undefined };
  [key: string]: JsonValue | undefined;
}

export type ResponseAuthAuthenticateData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "access_token"?: ApiToken; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultAuthAuthenticateData = { "access_token"?: ApiToken; [key: string]: JsonValue | undefined };
export type ResponsePawnTicketsListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "pawn_tickets"?: Array<ApiPawnTicket>; [key: string]: JsonValue | undefined }; "metadata"?: ApiMetadata; [key: string]: JsonValue | undefined };
export type ResultPawnTicketsListData = { "pawn_tickets"?: Array<ApiPawnTicket>; [key: string]: JsonValue | undefined };
export type ResponsePawnTicketsGetData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "pawn_ticket"?: ApiPawnTicket; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultPawnTicketsGetData = { "pawn_ticket"?: ApiPawnTicket; [key: string]: JsonValue | undefined };
export type ResponsePawnTicketsGoodsData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "pawn_goods"?: Array<ApiPawnGood>; [key: string]: JsonValue | undefined }; "metadata"?: ApiMetadata; [key: string]: JsonValue | undefined };
export type ResultPawnTicketsGoodsData = { "pawn_goods"?: Array<ApiPawnGood>; [key: string]: JsonValue | undefined };
export type ResponseOperationsListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "operations"?: Array<ApiOperation>; [key: string]: JsonValue | undefined }; "metadata"?: ApiMetadata; [key: string]: JsonValue | undefined };
export type ResultOperationsListData = { "operations"?: Array<ApiOperation>; [key: string]: JsonValue | undefined };
export type ResponseOperationsGetData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "operation"?: ApiOperation; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsGetData = { "operation"?: ApiOperation; [key: string]: JsonValue | undefined };
export type ResponseElementaryOperationsListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "operations"?: Array<ApiElementaryOperation>; [key: string]: JsonValue | undefined }; "metadata"?: ApiMetadata; [key: string]: JsonValue | undefined };
export type ResultElementaryOperationsListData = { "operations"?: Array<ApiElementaryOperation>; [key: string]: JsonValue | undefined };
export type ResponseElementaryOperationsGetData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "operation"?: ApiElementaryOperation; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultElementaryOperationsGetData = { "operation"?: ApiElementaryOperation; [key: string]: JsonValue | undefined };
export type ResponsePawnGoodsListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "pawn_goods"?: Array<ApiPawnGood>; [key: string]: JsonValue | undefined }; "metadata"?: ApiMetadata; [key: string]: JsonValue | undefined };
export type ResultPawnGoodsListData = { "pawn_goods"?: Array<ApiPawnGood>; [key: string]: JsonValue | undefined };
export type ResponsePawnGoodsGetData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "pawn_good"?: ApiPawnGood; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultPawnGoodsGetData = { "pawn_good"?: ApiPawnGood; [key: string]: JsonValue | undefined };
export type ResponseNaturalPersonsListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "clients_natural_persons"?: Array<ApiNaturalPerson>; [key: string]: JsonValue | undefined }; "metadata"?: ApiMetadata; [key: string]: JsonValue | undefined };
export type ResultNaturalPersonsListData = { "clients_natural_persons"?: Array<ApiNaturalPerson>; [key: string]: JsonValue | undefined };
export type ResponseNaturalPersonsCreateData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "natural_person_id"?: number | string; "natural_person_documents_id"?: Array<number | string> | null; "natural_person_loyalty_card_id"?: number | string | null; "natural_person_bank_cards_id"?: Array<number | string> | null; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultNaturalPersonsCreateData = { "natural_person_id"?: number | string; "natural_person_documents_id"?: Array<number | string> | null; "natural_person_loyalty_card_id"?: number | string | null; "natural_person_bank_cards_id"?: Array<number | string> | null; [key: string]: JsonValue | undefined };
export type ResponseNaturalPersonsGetData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "client_natural_person"?: ApiNaturalPerson; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultNaturalPersonsGetData = { "client_natural_person"?: ApiNaturalPerson; [key: string]: JsonValue | undefined };
export type ResponseLegalPersonsListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "clients_legal_persons"?: Array<ApiLegalPerson>; [key: string]: JsonValue | undefined }; "metadata"?: ApiMetadata; [key: string]: JsonValue | undefined };
export type ResultLegalPersonsListData = { "clients_legal_persons"?: Array<ApiLegalPerson>; [key: string]: JsonValue | undefined };
export type ResponseLegalPersonsCreateData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "legal_person_id"?: number | string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultLegalPersonsCreateData = { "legal_person_id"?: number | string; [key: string]: JsonValue | undefined };
export type ResponseLegalPersonsGetData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "client_legal_person"?: ApiLegalPerson; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultLegalPersonsGetData = { "client_legal_person"?: ApiLegalPerson; [key: string]: JsonValue | undefined };
export type ResponseEntitiesListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "entities"?: Array<ApiEntity>; [key: string]: JsonValue | undefined }; "metadata"?: ApiMetadata; [key: string]: JsonValue | undefined };
export type ResultEntitiesListData = { "entities"?: Array<ApiEntity>; [key: string]: JsonValue | undefined };
export type ResponseEntitiesGetData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "entity"?: ApiEntity; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultEntitiesGetData = { "entity"?: ApiEntity; [key: string]: JsonValue | undefined };
export type ResponseWorkplacesListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "workplaces"?: Array<ApiWorkplace>; [key: string]: JsonValue | undefined }; "metadata"?: ApiMetadata; [key: string]: JsonValue | undefined };
export type ResultWorkplacesListData = { "workplaces"?: Array<ApiWorkplace>; [key: string]: JsonValue | undefined };
export type ResponseWorkplacesGetData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "workplace"?: ApiWorkplace; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultWorkplacesGetData = { "workplace"?: ApiWorkplace; [key: string]: JsonValue | undefined };
export type ResponseClientDocumentsListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "documents"?: Array<ApiDocument>; [key: string]: JsonValue | undefined }; "metadata"?: ApiMetadata; [key: string]: JsonValue | undefined };
export type ResultClientDocumentsListData = { "documents"?: Array<ApiDocument>; [key: string]: JsonValue | undefined };
export type ResponseClientDocumentsCreateData = { "status": boolean; "http_code": number | string; "result": { "natural_person_documents_id": Array<number | string>; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultClientDocumentsCreateData = { "natural_person_documents_id": Array<number | string>; [key: string]: JsonValue | undefined };
export type ResponseClientDocumentsGetData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "document"?: ApiDocument; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultClientDocumentsGetData = { "document"?: ApiDocument; [key: string]: JsonValue | undefined };
export type ResponseBankCardsListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "bank_cards"?: Array<ApiBankCard>; [key: string]: JsonValue | undefined }; "metadata"?: ApiMetadata; [key: string]: JsonValue | undefined };
export type ResultBankCardsListData = { "bank_cards"?: Array<ApiBankCard>; [key: string]: JsonValue | undefined };
export type ResponseBankCardsCreateData = { "status": boolean; "http_code": number | string; "result": { "natural_person_bank_cards_id": Array<number | string>; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultBankCardsCreateData = { "natural_person_bank_cards_id": Array<number | string>; [key: string]: JsonValue | undefined };
export type ResponseBankCardsGetData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "bank_card"?: ApiBankCard; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultBankCardsGetData = { "bank_card"?: ApiBankCard; [key: string]: JsonValue | undefined };
export type ResponseNaturalPersonsBonusesHistoryData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "bonuses_history"?: Array<ApiBonusesHistory>; [key: string]: JsonValue | undefined }; "metadata"?: ApiMetadata; [key: string]: JsonValue | undefined };
export type ResultNaturalPersonsBonusesHistoryData = { "bonuses_history"?: Array<ApiBonusesHistory>; [key: string]: JsonValue | undefined };
export type ResponseTariffsListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "tariffs"?: Array<ApiTariff>; [key: string]: JsonValue | undefined }; "metadata"?: ApiMetadata; [key: string]: JsonValue | undefined };
export type ResultTariffsListData = { "tariffs"?: Array<ApiTariff>; [key: string]: JsonValue | undefined };
export type ResponseAccountsListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "accounts"?: Array<ApiAccount>; [key: string]: JsonValue | undefined }; "metadata"?: ApiMetadata; [key: string]: JsonValue | undefined };
export type ResultAccountsListData = { "accounts"?: Array<ApiAccount>; [key: string]: JsonValue | undefined };
export type ResponseAccountsGetData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "account"?: ApiAccount; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultAccountsGetData = { "account"?: ApiAccount; [key: string]: JsonValue | undefined };
export type ResponseCategoriesListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "categories"?: Array<ApiCategory>; [key: string]: JsonValue | undefined }; "metadata"?: ApiMetadata; [key: string]: JsonValue | undefined };
export type ResultCategoriesListData = { "categories"?: Array<ApiCategory>; [key: string]: JsonValue | undefined };
export type ResponseCategoriesSubcategoriesData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "subcategories"?: Array<ApiSubcategory>; [key: string]: JsonValue | undefined }; "metadata"?: ApiMetadata; [key: string]: JsonValue | undefined };
export type ResultCategoriesSubcategoriesData = { "subcategories"?: Array<ApiSubcategory>; [key: string]: JsonValue | undefined };
export type ResponseCategoriesJuniorSubcategoriesData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "junior_subcategories"?: Array<ApiJuniorSubcategory>; [key: string]: JsonValue | undefined }; "metadata"?: ApiMetadata; [key: string]: JsonValue | undefined };
export type ResultCategoriesJuniorSubcategoriesData = { "junior_subcategories"?: Array<ApiJuniorSubcategory>; [key: string]: JsonValue | undefined };
export type ResponseStoragesListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "storage_places"?: Array<ApiStoragePlaces>; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultStoragesListData = { "storage_places"?: Array<ApiStoragePlaces>; [key: string]: JsonValue | undefined };
export type ResponseMetalsListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "metals"?: Array<ApiMetal>; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultMetalsListData = { "metals"?: Array<ApiMetal>; [key: string]: JsonValue | undefined };
export type ResponseMetalsStandardsData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "metals_standarts"?: Array<ApiMetalStandart>; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultMetalsStandardsData = { "metals_standarts"?: Array<ApiMetalStandart>; [key: string]: JsonValue | undefined };
export type ResponseGemsListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "measures_units"?: Array<{ "measure_unit_id"?: number | string; "measure_unit_title"?: string; [key: string]: JsonValue | undefined }>; "gems_types"?: Array<{ "type_id"?: number | string; "type_title"?: string; "cut_type"?: Array<{ "cut_type_id"?: number | string; "cut_type_title"?: string; [key: string]: JsonValue | undefined }>; "color_group"?: Array<{ "color_group_id"?: number | string; "color_group_title"?: string; [key: string]: JsonValue | undefined }>; "purity_group"?: Array<{ "purity_group_id"?: number | string; "purity_group_title"?: string; [key: string]: JsonValue | undefined }>; [key: string]: JsonValue | undefined }>; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultGemsListData = { "measures_units"?: Array<{ "measure_unit_id"?: number | string; "measure_unit_title"?: string; [key: string]: JsonValue | undefined }>; "gems_types"?: Array<{ "type_id"?: number | string; "type_title"?: string; "cut_type"?: Array<{ "cut_type_id"?: number | string; "cut_type_title"?: string; [key: string]: JsonValue | undefined }>; "color_group"?: Array<{ "color_group_id"?: number | string; "color_group_title"?: string; [key: string]: JsonValue | undefined }>; "purity_group"?: Array<{ "purity_group_id"?: number | string; "purity_group_title"?: string; [key: string]: JsonValue | undefined }>; [key: string]: JsonValue | undefined }>; [key: string]: JsonValue | undefined };
export type ResponseGemsGetData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "jewelry_gems"?: Array<ApiAnswerGem>; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultGemsGetData = { "jewelry_gems"?: Array<ApiAnswerGem>; [key: string]: JsonValue | undefined };
export type ResponseAdChannelsListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "ad_channels"?: Array<ApiAdChannels>; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultAdChannelsListData = { "ad_channels"?: Array<ApiAdChannels>; [key: string]: JsonValue | undefined };
export type ResponseDocumentTypesListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "document_types"?: Array<ApiDocumentTypes>; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultDocumentTypesListData = { "document_types"?: Array<ApiDocumentTypes>; [key: string]: JsonValue | undefined };
export type ResponseOperationsCreatePawnData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "operation_id"?: number | string; "pawn_ticket_id"?: number | string; "pawn_good_ids"?: Array<number | string>; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsCreatePawnData = { "operation_id"?: number | string; "pawn_ticket_id"?: number | string; "pawn_good_ids"?: Array<number | string>; [key: string]: JsonValue | undefined };
export type ResponseOperationsUpdatePawnData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsUpdatePawnData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponseOperationsCreateProlongationData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "operation_id"?: number | string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsCreateProlongationData = { "operation_id"?: number | string; [key: string]: JsonValue | undefined };
export type ResponseOperationsUpdateProlongationData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsUpdateProlongationData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponseOperationsCreateRepledgeData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "operation_id"?: number | string; "pawn_ticket_id"?: number | string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsCreateRepledgeData = { "operation_id"?: number | string; "pawn_ticket_id"?: number | string; [key: string]: JsonValue | undefined };
export type ResponseOperationsUpdateRepledgeData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsUpdateRepledgeData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponseOperationsCreateAdditionalData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "operation_id"?: number | string; "pawn_ticket_id"?: number | string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsCreateAdditionalData = { "operation_id"?: number | string; "pawn_ticket_id"?: number | string; [key: string]: JsonValue | undefined };
export type ResponseOperationsUpdateAdditionalData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsUpdateAdditionalData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponseOperationsCreatePartialBuyoutData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "operation_id"?: number | string; "pawn_ticket_id"?: number | string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsCreatePartialBuyoutData = { "operation_id"?: number | string; "pawn_ticket_id"?: number | string; [key: string]: JsonValue | undefined };
export type ResponseOperationsUpdatePartialBuyoutData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsUpdatePartialBuyoutData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponseOperationsCreatePartialBuyoutPawnGoodData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "operation_id"?: number | string; "pawn_ticket_id"?: number | string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsCreatePartialBuyoutPawnGoodData = { "operation_id"?: number | string; "pawn_ticket_id"?: number | string; [key: string]: JsonValue | undefined };
export type ResponseOperationsUpdatePartialBuyoutPawnGoodData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsUpdatePartialBuyoutPawnGoodData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponseOperationsCreateBuyoutData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "operation_id"?: number | string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsCreateBuyoutData = { "operation_id"?: number | string; [key: string]: JsonValue | undefined };
export type ResponseOperationsUpdateBuyoutData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsUpdateBuyoutData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponseOperationsCreateSendRealizationData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "operation_id"?: number | string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsCreateSendRealizationData = { "operation_id"?: number | string; [key: string]: JsonValue | undefined };
export type ResponseOperationsUpdateSendRealizationData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsUpdateSendRealizationData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponseOperationsCreateSellRealizationData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "operation_id"?: number | string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsCreateSellRealizationData = { "operation_id"?: number | string; [key: string]: JsonValue | undefined };
export type ResponseOperationsUpdateSellRealizationData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsUpdateSellRealizationData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponseOperationsCreateWithdrawData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "operation_id"?: number | string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsCreateWithdrawData = { "operation_id"?: number | string; [key: string]: JsonValue | undefined };
export type ResponseOperationsUpdateWithdrawData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultOperationsUpdateWithdrawData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponsePawnGoodsUpdateData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultPawnGoodsUpdateData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponsePawnGoodsUpdateJewelryData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultPawnGoodsUpdateJewelryData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponsePawnGoodsUpdateVehicleData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultPawnGoodsUpdateVehicleData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponsePawnGoodsUpdatePhoneData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultPawnGoodsUpdatePhoneData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponsePawnGoodsUpdateTabletEbookData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultPawnGoodsUpdateTabletEbookData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponsePawnGoodsUpdateTvVideoData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultPawnGoodsUpdateTvVideoData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponsePawnGoodsUpdateWatchData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultPawnGoodsUpdateWatchData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponsePawnGoodsUpdatePhotoEquipData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultPawnGoodsUpdatePhotoEquipData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponsePawnGoodsUpdatePcComponentData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultPawnGoodsUpdatePcComponentData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponsePawnGoodsUpdateLaptopNetbookData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultPawnGoodsUpdateLaptopNetbookData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponsePawnGoodsUpdateHomeApplianceData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultPawnGoodsUpdateHomeApplianceData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponsePawnGoodsUpdateToolData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultPawnGoodsUpdateToolData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponsePawnGoodsUpdateClothesData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultPawnGoodsUpdateClothesData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponsePawnGoodsUpdateKidsClothesData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultPawnGoodsUpdateKidsClothesData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponseNaturalPersonsUpdateData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultNaturalPersonsUpdateData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponseClientDocumentsUpdateData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultClientDocumentsUpdateData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponseBankCardsUpdateData = { "status": boolean; "http_code": number | string; "result": { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultBankCardsUpdateData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponseLegalPersonsUpdateData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultLegalPersonsUpdateData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponseCashOpenData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultCashOpenData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponseCashCloseData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultCashCloseData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponseImagesUploadData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "message"?: string; [key: string]: JsonValue | undefined }; "metadata"?: { "id"?: number | string; "url"?: string; "urlfull"?: string; "account_id"?: number | string | null; "date"?: string | null; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultImagesUploadData = { "message"?: string; [key: string]: JsonValue | undefined };
export type ResponseGoodsListData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "goods"?: Array<ApiGood>; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultGoodsListData = { "goods"?: Array<ApiGood>; [key: string]: JsonValue | undefined };
export type ResponseNaturalPersonsContractsData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "contracts"?: Array<ApiContract>; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultNaturalPersonsContractsData = { "contracts"?: Array<ApiContract>; [key: string]: JsonValue | undefined };
export type ResponseLegalPersonsContractsData = { "status"?: boolean; "http_code"?: number | string; "result"?: { "contracts"?: Array<ApiContract>; [key: string]: JsonValue | undefined }; [key: string]: JsonValue | undefined };
export type ResultLegalPersonsContractsData = { "contracts"?: Array<ApiContract>; [key: string]: JsonValue | undefined };
export type ResponseIntegrationStatusData = { "status"?: boolean; "http_code"?: number | string; [key: string]: JsonValue | undefined };
export type ResultIntegrationStatusData = JsonValue;

export interface PawnTicketsListQuery {
  "page"?: number | `${bigint}`;
  "limit"?: number | `${bigint}`;
  "open_date_begin"?: string;
  "open_date_end"?: string;
  "close_date_begin"?: string;
  "close_date_end"?: string;
  "end_date_begin"?: string;
  "end_date_end"?: string;
  "status"?: string;
  "workplace_id"?: number | `${bigint}`;
  "clients"?: string;
  "pawn_chain_id"?: number | `${bigint}`;
  "document_number"?: string;
  "updated_at_begin"?: string;
  "updated_at_end"?: string;
  "open_time_begin"?: string;
  "open_time_end"?: string;
  "close_time_begin"?: string;
  "close_time_end"?: string;
  "end_time_begin"?: string;
  "end_time_end"?: string;
  [key: string]: QueryValue;
}

export interface OperationsListQuery {
  "page"?: number | `${bigint}`;
  "limit"?: number | `${bigint}`;
  "pawn_ticket_id"?: number | `${bigint}`;
  "pawn_chain_id"?: number | `${bigint}`;
  "entity_id"?: number | `${bigint}`;
  "type_operation"?: string;
  "account_id"?: number | `${bigint}`;
  "workplace_id"?: number | `${bigint}`;
  "date_begin"?: string;
  "date_end"?: string;
  "test_operation"?: 0 | 1;
  "time_begin"?: string;
  "time_end"?: string;
  "updated_at_begin"?: string;
  "updated_at_end"?: string;
  [key: string]: QueryValue;
}

export interface ElementaryOperationsListQuery {
  "page"?: number | `${bigint}`;
  "limit"?: number | `${bigint}`;
  "pawn_ticket_id"?: number | `${bigint}`;
  "type_operation"?: "pledge" | "prolongation" | "prolongation_online" | "sale_pledge" | "buyout" | "send_realization" | "sell_realization" | "withdraw";
  "account_id"?: number | `${bigint}`;
  "entity_id"?: number | `${bigint}`;
  "workplace_id"?: number | `${bigint}`;
  "date_begin"?: string;
  "date_end"?: string;
  "test_operation"?: 0 | 1;
  "time_begin"?: string;
  "time_end"?: string;
  [key: string]: QueryValue;
}

export interface PawnGoodsListQuery {
  "page"?: number | `${bigint}`;
  "limit"?: number | `${bigint}`;
  "category_id"?: number | `${bigint}`;
  "workplace_id"?: number | `${bigint}`;
  "status"?: Array<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>;
  [key: string]: QueryValue;
}

export interface NaturalPersonsListQuery {
  "page"?: number | `${bigint}`;
  "limit"?: number | `${bigint}`;
  "full_name"?: string;
  "phone"?: string;
  "inn"?: string;
  "loyalty_card_number"?: string;
  [key: string]: QueryValue;
}

export interface NaturalPersonsContractsQuery {
  "offset"?: number | `${bigint}`;
  "limit"?: number | `${bigint}`;
  "status"?: number | `${bigint}`;
  "workplace_id"?: number | `${bigint}`;
  [key: string]: QueryValue;
}

export interface LegalPersonsListQuery {
  "page"?: number | `${bigint}`;
  "limit"?: number | `${bigint}`;
  "name"?: string;
  [key: string]: QueryValue;
}

export interface LegalPersonsContractsQuery {
  "offset"?: number | `${bigint}`;
  "limit"?: number | `${bigint}`;
  "status"?: number | `${bigint}`;
  "workplace_id"?: number | `${bigint}`;
  [key: string]: QueryValue;
}

export interface EntitiesListQuery {
  "page"?: number | `${bigint}`;
  "limit"?: number | `${bigint}`;
  [key: string]: QueryValue;
}

export interface WorkplacesListQuery {
  "page"?: number | `${bigint}`;
  "limit"?: number | `${bigint}`;
  "state"?: 1 | 2;
  [key: string]: QueryValue;
}

export interface TariffsListQuery {
  "page"?: number | `${bigint}`;
  "limit"?: number | `${bigint}`;
  [key: string]: QueryValue;
}

export interface AccountsListQuery {
  "page"?: number | `${bigint}`;
  "limit"?: number | `${bigint}`;
  "status"?: 1 | 2 | 3;
  [key: string]: QueryValue;
}

export interface CategoriesListQuery {
  "page"?: number | `${bigint}`;
  "limit"?: number | `${bigint}`;
  [key: string]: QueryValue;
}

export interface StoragesListQuery {
  "workplace_id"?: number | `${bigint}`;
  [key: string]: QueryValue;
}

export interface MetalsListQuery {
  "page"?: number | `${bigint}`;
  "limit"?: number | `${bigint}`;
  [key: string]: QueryValue;
}

export interface ImagesUploadQuery {
  "object_id"?: number | `${bigint}`;
  "type"?: "pawn_good" | "client_avatar" | "client_file";
  "file"?: string;
  "workplace_id"?: number | `${bigint}`;
  [key: string]: QueryValue;
}

export interface GoodsListQuery {
  "offset"?: number | `${bigint}`;
  "limit"?: number | `${bigint}`;
  "workplace_id"?: number | `${bigint}`;
  "entity_id"?: number | `${bigint}`;
  "category_id"?: number | `${bigint}`;
  "is_repair_goods"?: number | `${bigint}`;
  "reserved"?: number | `${bigint}`;
  "status"?: string;
  [key: string]: QueryValue;
}

export type ImagesUploadFileQuery =
  | { type: 'pawn_good'; object_id: number | `${bigint}`; workplace_id?: number | `${bigint}` }
  | { type: 'client_avatar' | 'client_file'; object_id: number | `${bigint}`; workplace_id: number | `${bigint}` };
