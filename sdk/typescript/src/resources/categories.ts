import type { ApiResponse, JsonObject, JsonValue, RequestOptions } from '../types.js';
import type * as Models from '../models.js';
import { iteratePages } from '../runtime.js';
import { ApiServer, encodePathSegment, type RequestClient } from '../runtime.js';

/** API operations for the categories category. */
export class Categories {
  constructor(private readonly client: RequestClient) {}

  list(options: RequestOptions<Models.CategoriesListQuery> = {}): Promise<ApiResponse<Models.ResponseCategoriesListData, Models.ResultCategoriesListData>> {
    return this.client.request("GET", "/categories", options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseCategoriesListData, Models.ResultCategoriesListData>>;
  }

  subcategories(categoryId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseCategoriesSubcategoriesData, Models.ResultCategoriesSubcategoriesData>> {
    return this.client.request("GET", `/subcategories/${encodePathSegment(categoryId)}`, options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseCategoriesSubcategoriesData, Models.ResultCategoriesSubcategoriesData>>;
  }

  juniorSubcategories(categoryId: string | number, subcategoryId: string | number, options: RequestOptions = {}): Promise<ApiResponse<Models.ResponseCategoriesJuniorSubcategoriesData, Models.ResultCategoriesJuniorSubcategoriesData>> {
    return this.client.request("GET", `/junior_subcategories/${encodePathSegment(categoryId)}/${encodePathSegment(subcategoryId)}`, options.query ?? {}, undefined, ApiServer.Exchange, true, false, options.signal) as Promise<ApiResponse<Models.ResponseCategoriesJuniorSubcategoriesData, Models.ResultCategoriesJuniorSubcategoriesData>>;
  }
  /** Yield records lazily from the paginated response. */
  async *iterateListPages(options: RequestOptions<Models.CategoriesListQuery> = {}): AsyncGenerator<Models.ApiCategory> {
    yield* iteratePages<Models.ApiCategory>(options, async (query) => this.list({ ...options, query }), ["categories"], "page");
  }
}
