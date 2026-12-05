"use client";

import { useCallback } from "react";

import { useApiQuery } from "@/hooks/use-api-query";
import { brandsApi } from "@/services/api/brands.api";
import type { Brand } from "@/types/models";

export function useBrands() {
  const fetcher = useCallback(() => brandsApi.list(), []);

  return useApiQuery<Brand[]>(fetcher);
}
