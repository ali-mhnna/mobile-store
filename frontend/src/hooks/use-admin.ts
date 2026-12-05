"use client";

import { useCallback } from "react";

import { useApiQuery } from "@/hooks/use-api-query";
import { adminApi } from "@/services/api/admin.api";
import type { AdminOrderQuery, AdminUserQuery, Paginated, ProductQuery } from "@/types/api";
import type { AdminStats, Brand, Order, Product, User } from "@/types/models";

export function useAdminStats() {
  const fetcher = useCallback(() => adminApi.stats(), []);

  return useApiQuery<AdminStats>(fetcher);
}

export function useAdminOrders(query: AdminOrderQuery) {
  const { status, page } = query;
  const fetcher = useCallback(() => adminApi.orders({ status, page }), [status, page]);

  return useApiQuery<Paginated<Order>>(fetcher);
}

export function useAdminOrder(orderId: number) {
  const fetcher = useCallback(() => adminApi.order(orderId), [orderId]);

  return useApiQuery<Order>(fetcher);
}

export function useAdminProducts(query: ProductQuery) {
  const { search, page } = query;
  const fetcher = useCallback(() => adminApi.products({ search, page }), [search, page]);

  return useApiQuery<Paginated<Product>>(fetcher);
}

export function useAdminBrands() {
  const fetcher = useCallback(() => adminApi.brands(), []);

  return useApiQuery<Brand[]>(fetcher);
}

export function useAdminUsers(query: AdminUserQuery) {
  const { search, role, page } = query;
  const fetcher = useCallback(
    () => adminApi.users({ search, role, page }),
    [search, role, page],
  );

  return useApiQuery<Paginated<User>>(fetcher);
}
