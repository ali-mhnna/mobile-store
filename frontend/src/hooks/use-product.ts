"use client";

import { useCallback } from "react";

import { useApiQuery } from "@/hooks/use-api-query";
import { productsApi } from "@/services/api/products.api";
import type { Product } from "@/types/models";

export function useProduct(slug: string) {
  const fetcher = useCallback(() => productsApi.bySlug(slug), [slug]);

  return useApiQuery<Product>(fetcher);
}
