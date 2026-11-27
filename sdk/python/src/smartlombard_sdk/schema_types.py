"""OpenAPI-derived, non-validating types for common API payloads."""
from __future__ import annotations

from typing import Any, Literal, Required, TypedDict

JsonObject = dict[str, Any]

class Token(TypedDict, total=False):
    token: str
    expiration_time: str
    token_type: str

class PawnTicket(TypedDict, total=False):
    id: int
    pawn_chain_id: int
    document_number: str
    tariff_id: int | None
    loan_amount: str
    currency_code: CurrencyCode | None
    duration: int
    paid_percents: str
    accrued_percent: str
    open_date: str
    close_date: str | None
    end_date: str | None
    comment: str | None
    status: Literal[1, 2, 3, 4, 5] | None
    workplace_id: int | None
    client_natural_person_id: int | None
    client_legal_person_id: int | None
    entity_id: int | None
    test_operation: Literal[0, 1] | None
    pawn_ticket_debt: dict[str, Any]
    online_prolongation_url: str | None
    open_time: str
    close_time: str | None
    end_time: str | None
    grace_period_end_date: str | None
    grace_period_end_time: str | None
    UTC: str | None
    updated_at: str

class PawnGood(TypedDict, total=False):
    id: int
    pawn_id: int
    article: int
    name: str
    serial_number: str | None
    estimate_price: int | float | None
    currency_code: CurrencyCode | None
    category_id: int
    workplace_id: int
    type: Literal['other', 'jewelry', 'vehicle', 'mobile', 'tablet', 'tv_video', 'photo_equip', 'watch', 'tool', 'clothes', 'kids_clothes', 'pc_component', 'home_appliance', 'laptop_netbook']
    storage: str | None
    status: Literal[1, 2, 3, 4, 5, 6, 7, 8] | None
    test_operation: Literal[0, 1] | None
    description: str | None
    comment: str | None
    images_links: list[ImagesLinks] | None
    jewelry_extra: dict[str, Any]
    vehicle_extra: dict[str, Any]
    phone_extra: dict[str, Any]
    tablet_extra: dict[str, Any]
    tv_extra: dict[str, Any]
    photo_equip_extra: dict[str, Any]
    pc_extra: dict[str, Any]
    watch_extra: dict[str, Any]
    clothes_extra: dict[str, Any]
    kids_clothes_extra: dict[str, Any]
    home_appliance_extra: dict[str, Any]
    tool_extra: dict[str, Any]
    laptop_netbook_extra: dict[str, Any]
    pc_component_extra: dict[str, Any]

class Operation(TypedDict, total=False):
    id: int
    elementary_operation: dict[str, Any] | None
    pawn_chain_id: int | None
    UTC: str | None
    date: str
    sum: str
    workplace_id: int
    account_id: int
    client_natural_person_id: int | None
    client_legal_person_id: int | None
    ad_channel_id: int | None
    test_operation: Literal[0, 1]
    time: str
    updated_at: str
    pawn_good_id: int | None
    comment: str | None

class ElementaryOperation(TypedDict, total=False):
    id: int
    pawn_ticket_id: int | None
    pawn_chain_id: int | None
    type_operation: Literal['pledge', 'prolongation', 'prolongation_online', 'sale_pledge', 'buyout', 'send_realization', 'sell_realization', 'withdraw']
    type_sub_operation: Literal['repledge', 'dobor', 'sale_pledge', 'part_buyout', 'part_buyout_pawn_good'] | None
    payment_method: Literal['cash', 'bank_transfer']
    bank_account: str | None
    date: str
    UTC: str | None
    sum: str
    workplace_id: int
    account_id: int
    entity_id: int | None
    client_natural_person_id: int | None
    client_legal_person_id: int | float | None
    percent: str
    paid_debt_sum: str
    loss: str
    overprofit: str
    ad_channel_id: int | None
    test_operation: Literal[0, 1]
    time: str
    pawn_good_id: int | None
    comment: str | None

class NaturalPerson(TypedDict, total=False):
    id: int
    last_name: str
    name: str
    patronymic: str
    birth_date: str
    address: str
    actual_address: str
    place_of_birth: str
    phone: str
    email: str
    photo_link: ImagesLinks
    nationality: int
    resident: Literal[1, 2]
    inn: str
    snils: str
    additional_info: str
    warning_message: str
    loyalty_card_number: str
    loyalty_card_discount: dict[str, Any]
    bonuses: int
    ad_channel_id: int
    date_added: str
    photo_links: ImagesLinks | None

class LegalPerson(TypedDict, total=False):
    id: int
    name: str
    legal_address: str
    phone: str
    director_fio: str
    chief_accountant_fio: str
    inn: str
    kpp: str
    ogrn: str
    okpo: str
    oktmo: str
    ad_channel_id: int
    date_added: str

class Entity(TypedDict, total=False):
    id: int
    legal_form: str
    name: str
    inn: str
    legal_address: str
    phone: str
    director_fio: str
    chief_accountant_fio: str
    taxation_system: Literal[1, 2, 3, 4]
    kpp: str
    ogrn: str
    okpo: str
    oktmo: str
    number_in_lombard_register: str
    property_insurance_sum: str
    bank_details: list[BankDetail]

class Workplace(TypedDict, total=False):
    id: int
    title: str
    city: str
    address: str
    okato: str
    phone: str
    state: Literal[1, 2]
    image_links: ImagesLinks
    timezone: str
    timezone_utc: str

class Document(TypedDict, total=False):
    id: int
    type: str
    series_number: str
    issued_by: str
    issued_date: str
    code_department: str
    note: str
    expiration_date: str

class Tariff(TypedDict, total=False):
    id: int
    name: str
    comment: str
    payment_min_sum: int | float
    free_days: int
    loyalty_card_allowed: bool
    workplaces_id: list[int]
    status: Literal[1, 2, 3]
    option_round_sum_pay: str
    alert_exceeding_psk: bool
    duration_mode: str
    pawn_period: list[dict[str, Any]]
    max_pawn_sum: str
    round_duration: list[dict[str, Any]]
    min_duration_days: int
    calculation_days: int
    period_calculation: list[dict[str, Any]]
    grace_period_type: str
    grace_period_value: int
    grace_period_calculation: int
    grace_period_percents: list[dict[str, Any]]
    storage_fee: str
    estimate_cost: str
    tariff_percents: str
    specific_services: str

class BankDetail(TypedDict, total=False):
    bank_account: str
    bank_name: str
    correspondent_account: str
    bik: str

class Category(TypedDict, total=False):
    id: int
    name: str
    system_category: Literal[0, 1]

class Subcategory(TypedDict, total=False):
    id: int
    name: str
    system_category: Literal[0, 1]

class JuniorSubcategory(TypedDict, total=False):
    id: int
    name: str
    system_category: Literal[0, 1]

class Account(TypedDict, total=False):
    id: int
    login: str
    full_name: str
    phone: str
    inn: str
    role: str
    comment: str
    status: Literal[1, 2, 3]

class ImagesLinks(TypedDict, total=False):
    full_size: str
    preview: str

CurrencyCode = Literal['RUB', 'UAH', 'KZT', 'GEL', 'MDL', 'LVL', 'TMM', 'KGS', 'TJS', 'LTL', 'EUR', 'USD', 'AMD']

class Metadata(TypedDict, total=False):
    links: dict[str, Any]
    pagination: dict[str, Any]

class AnswerGem(TypedDict, total=False):
    gem_type_id: int
    amount: int
    weight: int | float
    type_title: str
    cut_type_title: str
    color_group_title: str
    purity_group_title: str
    measure_unit_title: str
    gem_estimate_price: str

class StoragePlaces(TypedDict, total=False):
    id: int
    name: str

class BankCard(TypedDict, total=False):
    id: int
    number: str
    date_end: str
    bank_name: str

class Metal(TypedDict, total=False):
    metal_id: int
    metal_name: str

class MetalStandart(TypedDict, total=False):
    metal_standart_id: int
    metal_standart_code: str
    metal_standart_name: str

class BonusesHistory(TypedDict, total=False):
    data_time_operation: str
    type_operation: str
    percent_add: str
    bonus_addition: int
    bonus_remove: int
    accrued: int

class AdChannels(TypedDict, total=False):
    ad_channel_id: int
    ad_channel_title: str

class DocumentTypes(TypedDict, total=False):
    id: int
    name: str
    state: int
    system_document_type: int

class PawnGoodEdit(TypedDict, total=False):
    type: Literal['other', 'jewelry', 'vehicle', 'mobile', 'tablet_ebook', 'photo_equip', 'tv_video', 'watch', 'home_appliance', 'tool', 'pc_component', 'clothes', 'kids_clothes', 'laptop_netbook']
    name: str
    serial_number: str
    estimate_price: int | float
    category_id: int
    subcategory_id: int
    junior_subcategory_id: int
    storage_id: int
    width: int
    length: int
    description: str
    comment: str

class PawnGoodJewelryExtra(TypedDict, total=False):
    type: Literal['other', 'jewelry', 'vehicle', 'mobile', 'tablet_ebook', 'photo_equip', 'tv_video', 'watch', 'home_appliance', 'tool', 'pc_component', 'clothes', 'kids_clothes', 'laptop_netbook']
    category_id: int
    subcategory_id: int
    junior_subcategory_id: int
    name: str
    estimate_price: int | float
    storage_id: int
    jewelry_extra: dict[str, Any]
    description: str
    comment: str

class PawnGoodVehicleExtra(TypedDict, total=False):
    type: Literal['other', 'jewelry', 'vehicle', 'mobile', 'tablet_ebook', 'photo_equip', 'tv_video', 'watch', 'home_appliance', 'tool', 'pc_component', 'clothes', 'kids_clothes', 'laptop_netbook']
    category_id: int
    subcategory_id: int
    junior_subcategory_id: int
    name: str
    estimate_price: int | float
    storage_id: int
    vehicle_extra: dict[str, Any]
    description: str
    comment: str

class PawnGoodPhoneExtra(TypedDict, total=False):
    type: Literal['other', 'jewelry', 'vehicle', 'mobile', 'tablet_ebook', 'photo_equip', 'tv_video', 'watch', 'home_appliance', 'tool', 'pc_component', 'clothes', 'kids_clothes', 'laptop_netbook']
    category_id: int
    subcategory_id: int
    junior_subcategory_id: int
    name: str
    estimate_price: int | float
    storage_id: int
    phone_extra: dict[str, Any]
    description: str
    comment: str

class PawnGoodTabletEbookExtra(TypedDict, total=False):
    type: Literal['other', 'jewelry', 'vehicle', 'mobile', 'tablet_ebook', 'photo_equip', 'tv_video', 'watch', 'home_appliance', 'tool', 'pc_component', 'clothes', 'kids_clothes', 'laptop_netbook']
    category_id: int
    subcategory_id: int
    junior_subcategory_id: int
    name: str
    serial_number: str
    estimate_price: int | float
    storage_id: int
    tablet_extra: dict[str, Any]
    description: str
    comment: str

class PawnGoodPhotoEquipExtra(TypedDict, total=False):
    type: Literal['other', 'jewelry', 'vehicle', 'mobile', 'tablet_ebook', 'photo_equip', 'tv_video', 'watch', 'home_appliance', 'tool', 'pc_component', 'clothes', 'kids_clothes', 'laptop_netbook']
    category_id: int
    subcategory_id: int
    junior_subcategory_id: int
    name: str
    serial_number: str
    estimate_price: int | float
    storage_id: int
    photo_equip_extra: dict[str, Any]
    description: str
    comment: str

class PawnGoodTvVideoExtra(TypedDict, total=False):
    type: Literal['other', 'jewelry', 'vehicle', 'mobile', 'tablet_ebook', 'photo_equip', 'tv_video', 'watch', 'home_appliance', 'tool', 'pc_component', 'clothes', 'kids_clothes', 'laptop_netbook']
    category_id: int
    subcategory_id: int
    junior_subcategory_id: int
    name: str
    serial_number: str
    estimate_price: int | float
    storage_id: int
    tv_extra: dict[str, Any]
    description: str
    comment: str

class PawnGoodWatchExtra(TypedDict, total=False):
    type: Literal['other', 'jewelry', 'vehicle', 'mobile', 'tablet_ebook', 'photo_equip', 'tv_video', 'watch', 'home_appliance', 'tool', 'pc_component', 'clothes', 'kids_clothes', 'laptop_netbook']
    category_id: int
    subcategory_id: int
    junior_subcategory_id: int
    name: str
    serial_number: str
    estimate_price: int | float
    storage_id: int
    watch_extra: dict[str, Any]
    description: str
    comment: str

class PawnGoodHomeApplianceExtra(TypedDict, total=False):
    type: Literal['other', 'jewelry', 'vehicle', 'mobile', 'tablet_ebook', 'photo_equip', 'tv_video', 'watch', 'home_appliance', 'tool', 'pc_component', 'clothes', 'kids_clothes', 'laptop_netbook']
    category_id: int
    subcategory_id: int
    junior_subcategory_id: int
    name: str
    serial_number: str
    estimate_price: int | float
    storage_id: int
    home_appliance_extra: dict[str, Any]
    description: str
    comment: str

class PawnGoodToolExtra(TypedDict, total=False):
    type: Literal['other', 'jewelry', 'vehicle', 'mobile', 'tablet_ebook', 'photo_equip', 'tv_video', 'watch', 'home_appliance', 'tool', 'pc_component', 'clothes', 'kids_clothes', 'laptop_netbook']
    category_id: int
    subcategory_id: int
    junior_subcategory_id: int
    name: str
    serial_number: str
    estimate_price: int | float
    storage_id: int
    tool_extra: dict[str, Any] | dict[str, Any] | dict[str, Any] | dict[str, Any]
    description: str
    comment: str

class PawnGoodPcComponentExtra(TypedDict, total=False):
    type: Literal['other', 'jewelry', 'vehicle', 'mobile', 'tablet_ebook', 'photo_equip', 'tv_video', 'watch', 'home_appliance', 'tool', 'pc_component', 'clothes', 'kids_clothes', 'laptop_netbook']
    category_id: int
    subcategory_id: int
    junior_subcategory_id: int
    name: str
    serial_number: str
    estimate_price: int | float
    storage_id: int
    pc_extra: dict[str, Any]
    description: str
    comment: str

class PawnGoodClothesExtra(TypedDict, total=False):
    type: Literal['other', 'jewelry', 'vehicle', 'mobile', 'tablet_ebook', 'photo_equip', 'tv_video', 'watch', 'home_appliance', 'tool', 'pc_component', 'clothes', 'kids_clothes', 'laptop_netbook']
    category_id: int
    subcategory_id: int
    junior_subcategory_id: int
    name: str
    serial_number: str
    estimate_price: int | float
    storage_id: int
    clothes_extra: dict[str, Any]
    description: str
    comment: str

class PawnGoodKidsClothesExtra(TypedDict, total=False):
    type: Literal['other', 'jewelry', 'vehicle', 'mobile', 'tablet_ebook', 'photo_equip', 'tv_video', 'watch', 'home_appliance', 'tool', 'pc_component', 'clothes', 'kids_clothes', 'laptop_netbook']
    category_id: int
    subcategory_id: int
    junior_subcategory_id: int
    name: str
    serial_number: str
    estimate_price: int | float
    storage_id: int
    kids_clothes_extra: dict[str, Any]
    description: str
    comment: str

class PawnGoodLaptopExtra(TypedDict, total=False):
    type: Literal['other', 'jewelry', 'vehicle', 'mobile', 'tablet_ebook', 'photo_equip', 'tv_video', 'watch', 'home_appliance', 'tool', 'pc_component', 'clothes', 'kids_clothes', 'laptop_netbook']
    category_id: int
    subcategory_id: int
    junior_subcategory_id: int
    name: str
    serial_number: str
    estimate_price: int | float
    storage_id: int
    laptop_netbook_extra: dict[str, Any]
    description: str
    comment: str

class PreciousGem(TypedDict, total=False):
    gem_type_id: int
    amount: int
    weight: int | float
    type_id: Literal[2, 3, 4, 5, 6, 7]
    cut_type_id: int
    color_group_id: int
    purity_group_id: int
    measure_unit_id: int
    gem_estimate_price: str

class MiddlePreciousGem(TypedDict, total=False):
    gem_type_id: int
    amount: int
    weight: int | float
    type_id: Literal[9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]
    cut_type: str
    color_group: str
    purity_group: str
    measure_unit_id: int
    gem_estimate_price: str

class NonePreciousGem(TypedDict, total=False):
    gem_type_id: int
    amount: int
    weight: int | float
    type_id: Literal[24, 25, 26, 27]

class _RequiredDocumentEdit(TypedDict):
    document_type: Required[int]
    series_number: Required[str]

class DocumentEdit(_RequiredDocumentEdit, total=False):
    issued_by: str
    issued_date: str
    code_deelementaryment: str
    note: str
    expiration_date: str | None

class _RequiredBankCardEdit(TypedDict):
    bank_card_number: Required[str]
    bank_card_date_end: Required[str]

class BankCardEdit(_RequiredBankCardEdit, total=False):
    bank_name: str

class _RequiredNaturalPersonEdit(TypedDict):
    name: Required[str]
    last_name: Required[str]
    nationality: Required[str]
    resident: Required[Literal[1, 2]]
    birth_date: Required[str]
    registered_city: Required[str]
    street: Required[str]
    house: Required[str]

class NaturalPersonEdit(_RequiredNaturalPersonEdit, total=False):
    patronymic: str
    appartment: str
    place_of_birth: str
    actual_address: str
    actual_address_with_registration: Literal[1, 0]
    phone: str
    email: str
    gender: Literal[1, 2]
    inn: str
    iin: str
    iin_date_issued: str
    snils: str
    about: str
    warning_message: str
    type_loyalty_card: int
    number_loyalty_card: str
    barcode_loyalty_card: str
    documents: list[DocumentEdit]
    ad_channel_id: int

class _RequiredLegalPersonEdit(TypedDict):
    legal_form: Required[str]
    legal_name: Required[str]
    country: Required[str]
    registered_city: Required[str]
    street: Required[str]
    house: Required[str]

class LegalPersonEdit(_RequiredLegalPersonEdit, total=False):
    building_number: str
    apartment: str
    post_index: str
    actual_address: str
    actual_address_with_registration: Literal[0, 1]
    phone: str
    director: str
    accountant: str
    email: str
    inn: str
    bin: str
    kpp: str
    ogrn: str
    okpo: str
    oktmo: str
    ad_channel_id: int
    about: str
    warning_message: str

class Other(TypedDict, total=False):
    pawn_ticket_id: int
    operation_id: int
    pawn_goods_sale: list[dict[str, Any]]
    pawn_goods_sell: list[dict[str, Any]]
    pawn_good_id: int
    client_id: int
    document_id: int
    workplace_id: int
    tariff_id: int
    entity_id: int
    duration: int
    price: int | float
    price_add: int | float
    sum_percent_pay: int | float
    sum_partial_buyout: int | float
    sum_buyout: int | float
    sum_bonus_pay: int
    payment_method: Literal[1, 2]
    payment_method_close: Literal[1, 2]
    bank_detail_id: int
    bank_detail_close_id: int
    comment: str
    open_date: str
    bank_card_id: int
    ad_channel_id: int
    test_operation: Literal[0, 1]
    gem_id: int
    storage_places_id: int
    dm_code: Literal[1, 2]
    metal_id: int
    metal_standart_id: int
    natural_person_id: int
    legal_person_id: int
    settings_difference: Literal[0, 1]
    page: int
    limit: int

class Good(TypedDict, total=False):
    id: int
    public_id: int | None
    pawn_good_id: int | None
    name: str | None
    serial_number: str | None
    buy_price: int | float | None
    sold_price: int | float
    profit: int | float | None
    sale_price: int | float | None
    reward_price: int | float | None
    category_id: int | None
    status: int | None
    status_date: str | None
    workplace_id: int | None
    entity_id: int | None
    client_id: int | None
    repair_price: int | float | None
    comment: str | None
    specification: str | None
    description: str | None
    test_operation: int
    gtin_code: str | None
    images_links: list[ImagesLinks]
    jewelry_extra: dict[str, Any]
    vehicle_extra: dict[str, Any]
    phone_extra: dict[str, Any]
    tablet_extra: dict[str, Any]
    tv_extra: dict[str, Any]
    photo_equip_extra: dict[str, Any]
    pc_extra: dict[str, Any]
    watch_extra: dict[str, Any]
    clothes_extra: dict[str, Any]
    kids_clothes_extra: dict[str, Any]
    home_appliance_extra: dict[str, Any]
    tool_extra: dict[str, Any]
    status_time: str | None
    pc_component_extra: dict[str, Any]

class NaturalPersonGoods(TypedDict, total=False):
    id: int

class LegalPersonGoods(TypedDict, total=False):
    id: int

class Contract(TypedDict, total=False):
    id: int
    type: int
    status: int
    document_number: str | None
    currency_code: str | None
    open_date: str | None
    sale_price: int | float | None
    reward: int | float | None
    buy_price: int | float | None
    profit: int | float | None
    sale_pledge_summ: int | float | None
    repair_price: int | float | None
    entity_id: int | None
    comment: str | None
    workplace_ids: list[int | None] | dict[str, int | None]
    open_time: str | None

class PreciousGemGoods(TypedDict, total=False):
    gem_type_id: int
    amount: int
    weight: int | float
    type_id: int
    cut_type_id: int
    color_group_id: int
    purity_group_id: int
    measure_unit_id: int
    gem_estimate_price: int | float

class MiddlePreciousGemGoods(TypedDict, total=False):
    gem_type_id: int
    amount: int
    weight: int | float
    type_id: Literal[9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]
    cut_type: str
    color_group: str
    purity_group: str
    measure_unit_id: int
    gem_estimate_price: int | float

class NonePreciousGemGoods(TypedDict, total=False):
    gem_type_id: int
    amount: int
    weight: int | float
    type_id: Literal[24, 25, 26, 27]

class ClothesExtra(TypedDict, total=False):
    brand: str
    clothes_size: str
    shoes_type_id: int

class KidsClothesExtra(TypedDict, total=False):
    brand: str
    clothes_size: str

class HomeApplianceExtra(TypedDict, total=False):
    brand: str
    model: str
    device_work: int
    useful_life: int
    warranty: int
    case_flaws_id: list[int]

class ToolExtra(TypedDict, total=False):
    device_type: str
    brand: str
    device_model: str
    tool_type_id: int
    disc_diameter: str
    power_type: str
    battery_voltage: str
    grinding_tool_type_id: int
    cartridge_type_id: int
    modes: int
    power_type_id: int

class _RequiredExchangeValidationIssue(TypedDict):
    message: Required[str | list[str]]

class ExchangeValidationIssue(_RequiredExchangeValidationIssue, total=False):
    field: str

class _RequiredExchangeValidationError(TypedDict):
    status: Required[Literal[False]]
    http_code: Required[Literal[412]]
    error: Required[ExchangeValidationIssue | list[ExchangeValidationIssue]]

class ExchangeValidationError(_RequiredExchangeValidationError, total=False):
    pass

class _RequiredGoodsValidationError(TypedDict):
    status: Required[Literal[False]]
    http_code: Required[Literal[412]]
    error: Required[dict[str, Any]]

class GoodsValidationError(_RequiredGoodsValidationError, total=False):
    pass

class PawnTicketResponse(TypedDict, total=False):
    pawn_ticket: PawnTicket

class PawnTicketListResponse(TypedDict, total=False):
    pawn_tickets: list[PawnTicket]

class NaturalPersonResponse(TypedDict, total=False):
    client_natural_person: NaturalPerson

class NaturalPersonsListResponse(TypedDict, total=False):
    clients_natural_persons: list[NaturalPerson]

class GoodsListResponse(TypedDict, total=False):
    goods: list[Good]

class PawnTicketsListQuery(TypedDict, total=False):
    clients: str
    close_date_begin: str
    close_date_end: str
    close_time_begin: str
    close_time_end: str
    document_number: str
    end_date_begin: str
    end_date_end: str
    end_time_begin: str
    end_time_end: str
    limit: int
    open_date_begin: str
    open_date_end: str
    open_time_begin: str
    open_time_end: str
    page: int
    pawn_chain_id: int
    status: str
    updated_at_begin: str
    updated_at_end: str
    workplace_id: int

class OperationsListQuery(TypedDict, total=False):
    account_id: int
    date_begin: str
    date_end: str
    entity_id: int
    limit: int
    page: int
    pawn_chain_id: int
    pawn_ticket_id: int
    test_operation: Literal[0, 1]
    time_begin: str
    time_end: str
    type_operation: str
    updated_at_begin: str
    updated_at_end: str
    workplace_id: int

class ElementaryOperationsListQuery(TypedDict, total=False):
    account_id: int
    date_begin: str
    date_end: str
    entity_id: int
    limit: int
    page: int
    pawn_ticket_id: int
    test_operation: Literal[0, 1]
    time_begin: str
    time_end: str
    type_operation: Literal['pledge', 'prolongation', 'prolongation_online', 'sale_pledge', 'buyout', 'send_realization', 'sell_realization', 'withdraw']
    workplace_id: int

class PawnGoodsListQuery(TypedDict, total=False):
    category_id: int
    limit: int
    page: int
    status: list[Literal[1, 2, 3, 4, 5, 6, 7, 8]]
    workplace_id: int

class NaturalPersonsListQuery(TypedDict, total=False):
    full_name: str
    inn: str
    limit: int
    loyalty_card_number: str
    page: int
    phone: str

class NaturalPersonsCreateResult(TypedDict, total=False):
    natural_person_id: int
    natural_person_documents_id: list[int] | None
    natural_person_loyalty_card_id: int | None
    natural_person_bank_cards_id: list[int] | None

class LegalPersonsListQuery(TypedDict, total=False):
    limit: int
    name: str
    page: int

class LegalPersonsCreateResult(TypedDict, total=False):
    legal_person_id: int

class EntitiesListQuery(TypedDict, total=False):
    limit: int
    page: int

class WorkplacesListQuery(TypedDict, total=False):
    limit: int
    page: int
    state: Literal[1, 2]

class ClientDocumentsCreateResult(TypedDict, total=False):
    natural_person_documents_id: list[int]

class BankCardsCreateResult(TypedDict, total=False):
    natural_person_bank_cards_id: list[int]

class TariffsListQuery(TypedDict, total=False):
    limit: int
    page: int

class AccountsListQuery(TypedDict, total=False):
    limit: int
    page: int
    status: Literal[1, 2, 3]

class CategoriesListQuery(TypedDict, total=False):
    limit: int
    page: int

class StoragesListQuery(TypedDict, total=False):
    workplace_id: int

class MetalsListQuery(TypedDict, total=False):
    limit: int
    page: int

class OperationsCreatePawnResult(TypedDict, total=False):
    operation_id: int
    pawn_ticket_id: int
    pawn_good_ids: list[int]

class OperationsUpdatePawnResult(TypedDict, total=False):
    message: str

class OperationsCreateProlongationResult(TypedDict, total=False):
    operation_id: int

class OperationsUpdateProlongationResult(TypedDict, total=False):
    message: str

class OperationsCreateRepledgeResult(TypedDict, total=False):
    operation_id: int
    pawn_ticket_id: int

class OperationsUpdateRepledgeResult(TypedDict, total=False):
    message: str

class OperationsCreateAdditionalResult(TypedDict, total=False):
    operation_id: int
    pawn_ticket_id: int

class OperationsUpdateAdditionalResult(TypedDict, total=False):
    message: str

class OperationsCreatePartialBuyoutResult(TypedDict, total=False):
    operation_id: int
    pawn_ticket_id: int

class OperationsUpdatePartialBuyoutResult(TypedDict, total=False):
    message: str

class OperationsCreatePartialBuyoutPawnGoodResult(TypedDict, total=False):
    operation_id: int
    pawn_ticket_id: int

class OperationsUpdatePartialBuyoutPawnGoodResult(TypedDict, total=False):
    message: str

class OperationsCreateBuyoutResult(TypedDict, total=False):
    operation_id: int

class OperationsUpdateBuyoutResult(TypedDict, total=False):
    message: str

class OperationsCreateSendRealizationResult(TypedDict, total=False):
    operation_id: int

class OperationsUpdateSendRealizationResult(TypedDict, total=False):
    message: str

class OperationsCreateSellRealizationResult(TypedDict, total=False):
    operation_id: int

class OperationsUpdateSellRealizationResult(TypedDict, total=False):
    message: str

class OperationsCreateWithdrawResult(TypedDict, total=False):
    operation_id: int

class OperationsUpdateWithdrawResult(TypedDict, total=False):
    message: str

class PawnGoodsUpdateResult(TypedDict, total=False):
    message: str

class PawnGoodsUpdateJewelryResult(TypedDict, total=False):
    message: str

class PawnGoodsUpdateVehicleResult(TypedDict, total=False):
    message: str

class PawnGoodsUpdatePhoneResult(TypedDict, total=False):
    message: str

class PawnGoodsUpdateTabletEbookResult(TypedDict, total=False):
    message: str

class PawnGoodsUpdateTvVideoResult(TypedDict, total=False):
    message: str

class PawnGoodsUpdateWatchResult(TypedDict, total=False):
    message: str

class PawnGoodsUpdatePhotoEquipResult(TypedDict, total=False):
    message: str

class PawnGoodsUpdatePcComponentResult(TypedDict, total=False):
    message: str

class PawnGoodsUpdateLaptopNetbookResult(TypedDict, total=False):
    message: str

class PawnGoodsUpdateHomeApplianceResult(TypedDict, total=False):
    message: str

class PawnGoodsUpdateToolResult(TypedDict, total=False):
    message: str

class PawnGoodsUpdateClothesResult(TypedDict, total=False):
    message: str

class PawnGoodsUpdateKidsClothesResult(TypedDict, total=False):
    message: str

class NaturalPersonsUpdateResult(TypedDict, total=False):
    message: str

class ClientDocumentsUpdateResult(TypedDict, total=False):
    message: str

class BankCardsUpdateResult(TypedDict, total=False):
    message: str

class LegalPersonsUpdateResult(TypedDict, total=False):
    message: str

class CashOpenResult(TypedDict, total=False):
    message: str

class CashCloseResult(TypedDict, total=False):
    message: str

class ImagesUploadResult(TypedDict, total=False):
    message: str

class ImagesUploadQuery(TypedDict, total=False):
    file: str
    object_id: int
    type: Literal['pawn_good', 'client_avatar', 'client_file']
    workplace_id: int

class GoodsListQuery(TypedDict, total=False):
    category_id: int
    entity_id: int
    is_repair_goods: int
    limit: int
    offset: int
    reserved: int
    status: str
    workplace_id: int

class NaturalPersonsContractsQuery(TypedDict, total=False):
    limit: int
    offset: int
    status: int
    workplace_id: int

class LegalPersonsContractsQuery(TypedDict, total=False):
    limit: int
    offset: int
    status: int
    workplace_id: int

