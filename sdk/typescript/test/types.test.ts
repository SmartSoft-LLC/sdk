import { Client, type ApiContract, type ApiDocument, type ApiDocumentEdit, type ApiGood, type ApiNaturalPersonEditInput, type ApiOperation, type ApiPawnGood, type ApiPawnTicket, type ImagesUploadFileQuery, type PawnTicketsListQuery, type ResultNaturalPersonsCreateData } from '../src/index.js';

const validQuery: PawnTicketsListQuery = { page: 2, limit: 20, status: '1, 2', document_number: 'A-12' };
const validTicket: ApiPawnTicket = { id: '9007199254740993', workplace_id: 123, test_operation: 1, extra_upstream_field: true };
const exponentTicket: ApiPawnTicket = { id: '1e1001', pawn_chain_id: '-1.25E+1002' };
const exponentGood: ApiPawnGood = { estimate_price: '1e1001', photo_equip_extra: { screen_flaws_id: ['1e1001'] } };
const createdWithExponent: ResultNaturalPersonsCreateData = { natural_person_id: '1e1001', natural_person_bank_cards_id: ['1e1001'] };
void exponentTicket;
void exponentGood;
void createdWithExponent;
void validQuery;
void validTicket;

const monetaryTicket: ApiPawnTicket = { loan_amount: '3000.50', pawn_ticket_debt: { percents_to_pay: 0, commission_sum: '12.50', sum_debt: '3013.00' }, close_date: null };
const monetaryOperation: ApiOperation = { sum: '100.50', UTC: null };
const document: ApiDocument = { expiration_date: '' };
const documentEdit: ApiDocumentEdit = { document_type: 1, series_number: '123', expiration_date: null };
const good: ApiGood = { status_time: null };
const missingStatusTime: ApiGood = {};
const goodsContract: ApiContract = { workplace_ids: [1, '9007199254740993'] };
const sparseGoodsContract: ApiContract = { workplace_ids: { '2': 3 } };
const emptyGood: ApiGood = { pawn_good_id: null, status_date: null, name: null };
const photoGood: ApiGood = { images_links: [{ full_size: '/image.jpg', preview: '/thumbnail.jpg' }] };
const pawnGood: ApiPawnGood = { images_links: null };
void monetaryTicket;
void monetaryOperation;
void document;
void documentEdit;
void good;
void missingStatusTime;
void goodsContract;
void sparseGoodsContract;
void emptyGood;
void photoGood;
void pawnGood;

// @ts-expect-error photos are arrays of links
const wrongPhotos: ApiGood = { images_links: { full_size: '/image.jpg' } };
void wrongPhotos;

// @ts-expect-error monetary operation sums are decimal strings
const wrongSum: ApiOperation = { sum: 100.5 };
void wrongSum;

// @ts-expect-error the optional status time is a string or null
const wrongStatusTime: ApiGood = { status_time: 123 };
void wrongStatusTime;

const validAvatar: ImagesUploadFileQuery = { type: 'client_avatar', object_id: 24, workplace_id: 3 };
void validAvatar;

// @ts-expect-error page is numeric in the API contract
const invalidPage: PawnTicketsListQuery = { page: 'second' };
void invalidPage;

// @ts-expect-error IDs accept integer literals or decimal strings
const invalidId: ApiPawnTicket = { workplace_id: { id: 1 } };
void invalidId;

// @ts-expect-error client uploads require a workplace ID
const invalidAvatar: ImagesUploadFileQuery = { type: 'client_file', object_id: 24 };
void invalidAvatar;

declare const client: Client;
declare const upload: Blob;
declare const personInput: ApiNaturalPersonEditInput;
// @ts-expect-error request IDs must not accept exponent notation
const invalidInput: ApiNaturalPersonEditInput = { ad_channel_id: '1e1001' };
void invalidInput;
client.naturalPersons.create({ ...personInput, ad_channel_id: '9007199254740993' });
// @ts-expect-error generated request body rejects exponent-form IDs
client.naturalPersons.create({ ...personInput, ad_channel_id: '1e1001' });
// `${bigint}` also accepts non-decimal literals; TypeScript cannot exclude them from this non-generic type.
client.naturalPersons.create({ ...personInput, ad_channel_id: '0x10' });
type PawnInput = Parameters<Client['operations']['createPawn']>[0];
declare const pawnInput: PawnInput;
const decimalPrice: PawnInput = { ...pawnInput, price: 854.22 };
// @ts-expect-error the OpenAPI contract specifies a JSON number for price
const stringPrice: PawnInput = { ...pawnInput, price: '9007199254740993' };
void decimalPrice;
void stringPrice;
// @ts-expect-error query IDs must not accept arbitrary text
const invalidQueryId: PawnTicketsListQuery = { workplace_id: 'not-an-id' };
void invalidQueryId;
// @ts-expect-error upload IDs must not accept exponent notation
const invalidUploadId: ImagesUploadFileQuery = { type: 'pawn_good', object_id: '1e1001' };
void invalidUploadId;
// @ts-expect-error upload metadata is required
client.images.uploadFile(upload, 'ticket.png');
// @ts-expect-error options must include query
client.images.uploadFile(upload, 'ticket.png', {});
// @ts-expect-error client file requires workplace_id
client.images.uploadFile(upload, 'client.png', { query: { type: 'client_file', object_id: 1 } });
client.images.uploadFile(upload, 'ticket.png', { query: { type: 'pawn_good', object_id: 1 } });
async function responseTypeExample(): Promise<void> {
  const response = await client.pawnTickets.list();
  // @ts-expect-error result can be null when the API omits it
  response.result.pawn_tickets;
  const ticketId: ApiPawnTicket['id'] = response.result?.pawn_tickets?.[0]?.id;
  void ticketId;
  const operation = await client.operations.get(12);
  const operationId: ApiOperation['id'] = operation.result?.operation?.id;
  const metals = await client.metals.list();
  const metalId = metals.result?.metals?.[0]?.metal_id;
  const entities = await client.entities.list();
  const entityId = entities.result?.entities?.[0]?.id;
  const created = await client.naturalPersons.create(personInput);
  const createdId = created.result?.natural_person_id;
  const createdBankCard = created.result?.natural_person_bank_cards_id?.[0];
  const opened = await client.cash.open({ workplace_id: 1 });
  const openingMessage: string | undefined = opened.result?.message;
  const uploaded = await client.images.uploadFile(upload, 'ticket.png', { query: { type: 'pawn_good', object_id: 1 } });
  const uploadedId = uploaded.data.metadata?.id;
  const uploadedMessage: string | undefined = uploaded.result?.message;
  void operationId;
  void metalId;
  void entityId;
  void createdId;
  void createdBankCard;
  void openingMessage;
  void uploadedId;
  void uploadedMessage;
}
void responseTypeExample;
