import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { iteratePages } from '../runtime.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the accounts category. */
export class Accounts {
  constructor(private readonly client: RequestClient) {}

  list(options: RequestOptions<Models.AccountsListQuery> = {}): Promise<ApiResponse<Models.ResponseAccountsListData, Models.ResultAccountsListData>> {
    return this.client.request("GET", "/accounts", options.query ?? {}, undefined, ApiServer.Exchange, false, false, options.signal) as Promise<ApiResponse<Models.ResponseAccountsListData, Models.ResultAccountsListData>>;
  }

  get(accountId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseAccountsGetData, Models.ResultAccountsGetData>> {
    return this.client.request("GET", `/accounts/${encodePathSegment(accountId)}`, options.query ?? {}, undefined, ApiServer.Exchange, false, false, options.signal) as Promise<ApiResponse<Models.ResponseAccountsGetData, Models.ResultAccountsGetData>>;
  }
  /** Yield records lazily from the paginated response. */
  async *iterateListPages(options: RequestOptions<Models.AccountsListQuery> = {}): AsyncGenerator<Models.ApiAccount> {
    yield* iteratePages<Models.ApiAccount>(options, async (query) => this.list({ ...options, query }), ["accounts"], "page");
  }
}
