import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { iteratePages } from '../runtime.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the pawn tickets category. */
export class PawnTickets {
  constructor(private readonly client: RequestClient) {}

  list(options: RequestOptions<Models.PawnTicketsListQuery> = {}): Promise<ApiResponse<Models.ResponsePawnTicketsListData, Models.ResultPawnTicketsListData>> {
    return this.client.request("GET", "/pawn_tickets", options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnTicketsListData, Models.ResultPawnTicketsListData>>;
  }

  get(pawnTicketId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponsePawnTicketsGetData, Models.ResultPawnTicketsGetData>> {
    return this.client.request("GET", `/pawn_tickets/${encodePathSegment(pawnTicketId)}`, options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnTicketsGetData, Models.ResultPawnTicketsGetData>>;
  }

  goods(pawnTicketId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponsePawnTicketsGoodsData, Models.ResultPawnTicketsGoodsData>> {
    return this.client.request("GET", `/pawn_tickets/${encodePathSegment(pawnTicketId)}/pawn_goods`, options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponsePawnTicketsGoodsData, Models.ResultPawnTicketsGoodsData>>;
  }
  /** Yield records lazily from the paginated response. */
  async *iterateListPages(options: RequestOptions<Models.PawnTicketsListQuery> = {}): AsyncGenerator<Models.ApiPawnTicket> {
    yield* iteratePages<Models.ApiPawnTicket>(options, async (query) => this.list({ ...options, query }), ["pawn_tickets"], "page");
  }
}
