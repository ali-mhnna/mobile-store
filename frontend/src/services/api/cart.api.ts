import { httpDelete, httpGet, httpPost, httpPut } from "@/services/api/client";
import type { Cart } from "@/types/models";

export const cartApi = {
  get: async (): Promise<Cart> => {
    const response = await httpGet<{ data: Cart }>("/cart");

    return response.data;
  },

  addItem: async (productId: number, quantity: number): Promise<Cart> => {
    const response = await httpPost<{ data: Cart }>("/cart/items", {
      product_id: productId,
      quantity,
    });

    return response.data;
  },

  updateItem: async (itemId: number, quantity: number): Promise<Cart> => {
    const response = await httpPut<{ data: Cart }>(`/cart/items/${itemId}`, { quantity });

    return response.data;
  },

  removeItem: async (itemId: number): Promise<Cart> => {
    const response = await httpDelete<{ data: Cart }>(`/cart/items/${itemId}`);

    return response.data;
  },
};
