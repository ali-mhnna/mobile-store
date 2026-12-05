"use client";

import { useCallback } from "react";

import { useApiQuery } from "@/hooks/use-api-query";
import { productsApi } from "@/services/api/products.api";
import type { Paginated, ProductQuery } from "@/types/api";
import type { Product } from "@/types/models";

export function useProducts(query: ProductQuery) {
  const { brand_id, search, min_price, max_price, sort, page, per_page } = query;

  const fetcher = useCallback(
    () =>
      productsApi.list({
        brand_id,
        search,
        min_price,
        max_price,
        sort,
        page,
        per_page,
      }),
    [brand_id, search, min_price, max_price, sort, page, per_page],
  );

  return useApiQuery<Paginated<Product>>(fetcher);
}
