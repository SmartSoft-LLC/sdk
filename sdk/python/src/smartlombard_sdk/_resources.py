from __future__ import annotations

from smartlombard_sdk.resources.accounts import Accounts
from smartlombard_sdk.resources.ad_channels import AdChannels
from smartlombard_sdk.resources.bank_cards import BankCards
from smartlombard_sdk.resources.cash import Cash
from smartlombard_sdk.resources.categories import Categories
from smartlombard_sdk.resources.client_documents import ClientDocuments
from smartlombard_sdk.resources.document_types import DocumentTypes
from smartlombard_sdk.resources.elementary_operations import ElementaryOperations
from smartlombard_sdk.resources.entities import Entities
from smartlombard_sdk.resources.gems import Gems
from smartlombard_sdk.resources.goods import Goods
from smartlombard_sdk.resources.images import Images
from smartlombard_sdk.resources.integration import Integration
from smartlombard_sdk.resources.legal_persons import LegalPersons
from smartlombard_sdk.resources.metals import Metals
from smartlombard_sdk.resources.natural_persons import NaturalPersons
from smartlombard_sdk.resources.operations import Operations
from smartlombard_sdk.resources.pawn_goods import PawnGoods
from smartlombard_sdk.resources.pawn_tickets import PawnTickets
from smartlombard_sdk.resources.storages import Storages
from smartlombard_sdk.resources.tariffs import Tariffs
from smartlombard_sdk.resources.workplaces import Workplaces


class ResourceCollection:
    accounts: Accounts
    ad_channels: AdChannels
    bank_cards: BankCards
    cash: Cash
    categories: Categories
    client_documents: ClientDocuments
    document_types: DocumentTypes
    elementary_operations: ElementaryOperations
    entities: Entities
    gems: Gems
    goods: Goods
    images: Images
    integration: Integration
    legal_persons: LegalPersons
    metals: Metals
    natural_persons: NaturalPersons
    operations: Operations
    pawn_goods: PawnGoods
    pawn_tickets: PawnTickets
    storages: Storages
    tariffs: Tariffs
    workplaces: Workplaces

    def __init__(self, transport):
        self.accounts = Accounts(transport)
        self.ad_channels = AdChannels(transport)
        self.bank_cards = BankCards(transport)
        self.cash = Cash(transport)
        self.categories = Categories(transport)
        self.client_documents = ClientDocuments(transport)
        self.document_types = DocumentTypes(transport)
        self.elementary_operations = ElementaryOperations(transport)
        self.entities = Entities(transport)
        self.gems = Gems(transport)
        self.goods = Goods(transport)
        self.images = Images(transport)
        self.integration = Integration(transport)
        self.legal_persons = LegalPersons(transport)
        self.metals = Metals(transport)
        self.natural_persons = NaturalPersons(transport)
        self.operations = Operations(transport)
        self.pawn_goods = PawnGoods(transport)
        self.pawn_tickets = PawnTickets(transport)
        self.storages = Storages(transport)
        self.tariffs = Tariffs(transport)
        self.workplaces = Workplaces(transport)
