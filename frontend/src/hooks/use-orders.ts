"use client";

import { useCallback } from "react";

import { useApiQuery } from "@/hooks/use-api-query";
import { ordersApi } from "@/services/api/orders.api";
import type { Paginated } from "@/types/api";
import type { Order } from "@/types/models";

export function useOrders(page: number) {
  const fetcher = useCallback(() => ordersApi.list(page), [page]);

  return useApiQuery<Paginated<Order>>(fetcher);
}

export function useOrder(orderId: number) {
  const fetcher = useCallback(() => ordersApi.byId(orderId), [orderId]);

  return useApiQuery<Order>(fetcher);
}
