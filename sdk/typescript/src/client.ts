import { ClientCore } from './runtime.js';
import { Accounts, AdChannels, BankCards, Cash, Categories, ClientDocuments, DocumentTypes, ElementaryOperations, Entities, Gems, Goods, Images, Integration, LegalPersons, Metals, NaturalPersons, Operations, PawnGoods, PawnTickets, Storages, Tariffs, Workplaces } from './resources/index.js';
import type { AccessToken } from './types.js';
import type { Fetch } from './runtime.js';

export interface ClientOptions {
  accessToken?: string | AccessToken;
  baseUrls?: Partial<Record<import('./runtime.js').ApiServer, string>>;
  timeoutMs?: number;
}
/** SmartLombard API client. Requires Node.js 22+ or a compatible Fetch implementation. */
export class Client extends ClientCore {
  constructor(options: ClientOptions & { fetch?: Fetch } = {}) {
    const { fetch, ...coreOptions } = options;
    super(fetch, coreOptions);
  }
  readonly accounts = new Accounts(this);
  readonly adChannels = new AdChannels(this);
  readonly bankCards = new BankCards(this);
  readonly cash = new Cash(this);
  readonly categories = new Categories(this);
  readonly clientDocuments = new ClientDocuments(this);
  readonly documentTypes = new DocumentTypes(this);
  readonly elementaryOperations = new ElementaryOperations(this);
  readonly entities = new Entities(this);
  readonly gems = new Gems(this);
  readonly goods = new Goods(this);
  readonly images = new Images(this);
  readonly integration = new Integration(this);
  readonly legalPersons = new LegalPersons(this);
  readonly metals = new Metals(this);
  readonly naturalPersons = new NaturalPersons(this);
  readonly operations = new Operations(this);
  readonly pawnGoods = new PawnGoods(this);
  readonly pawnTickets = new PawnTickets(this);
  readonly storages = new Storages(this);
  readonly tariffs = new Tariffs(this);
  readonly workplaces = new Workplaces(this);
}
