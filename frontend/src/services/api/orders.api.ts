import { httpGet, httpPatch, httpPost, toQueryParams } from "@/services/api/client";
import type { CreateOrderPayload, Paginated } from "@/types/api";
import type { Order } from "@/types/models";

export const ordersApi = {
  list: (page = 1) =>
    httpGet<Paginated<Order>>("/orders", { params: toQueryParams({ page }) }),

  byId: async (orderId: number): Promise<Order> => {
    const response = await httpGet<{ data: Order }>(`/orders/${orderId}`);

    return response.data;
  },

  create: async (payload: CreateOrderPayload): Promise<Order> => {
    const response = await httpPost<{ data: Order }>("/orders", payload);

    return response.data;
  },

  cancel: async (orderId: number): Promise<Order> => {
    const response = await httpPatch<{ data: Order }>(`/orders/${orderId}/cancel`);

    return response.data;
  },
};
