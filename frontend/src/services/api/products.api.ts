import { httpGet, toQueryParams } from "@/services/api/client";
import type { Paginated, ProductQuery } from "@/types/api";
import type { Product } from "@/types/models";

export const productsApi = {
  list: (query: ProductQuery = {}) =>
    httpGet<Paginated<Product>>("/products", {
      params: toQueryParams({
        brand_id: query.brand_id,
        search: query.search,
        min_price: query.min_price,
        max_price: query.max_price,
        sort: query.sort,
        per_page: query.per_page,
        page: query.page,
      }),
    }),

  bySlug: async (slug: string): Promise<Product> => {
    const response = await httpGet<{ data: Product }>(`/products/${slug}`);

    return response.data;
  },
};
