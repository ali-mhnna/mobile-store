import {
  httpDelete,
  httpGet,
  httpPatch,
  httpPost,
  httpPut,
  toQueryParams,
} from "@/services/api/client";
import type {
  AdminOrderQuery,
  AdminUserQuery,
  Paginated,
  ProductQuery,
} from "@/types/api";
import type {
  AdminStats,
  Brand,
  Order,
  OrderStatus,
  Product,
  User,
  UserRole,
} from "@/types/models";

export const adminApi = {
  stats: async (): Promise<AdminStats> => {
    const response = await httpGet<{ data: AdminStats }>("/admin/stats");

    return response.data;
  },

  orders: (query: AdminOrderQuery = {}) =>
    httpGet<Paginated<Order>>("/admin/orders", {
      params: toQueryParams({ status: query.status, page: query.page }),
    }),

  order: async (orderId: number): Promise<Order> => {
    const response = await httpGet<{ data: Order }>(`/admin/orders/${orderId}`);

    return response.data;
  },

  updateOrderStatus: async (orderId: number, status: OrderStatus): Promise<Order> => {
    const response = await httpPatch<{ data: Order }>(`/admin/orders/${orderId}/status`, {
      status,
    });

    return response.data;
  },

  products: (query: ProductQuery = {}) =>
    httpGet<Paginated<Product>>("/admin/products", {
      params: toQueryParams({
        brand_id: query.brand_id,
        search: query.search,
        sort: query.sort,
        per_page: query.per_page,
        page: query.page,
      }),
    }),

  createProduct: async (payload: FormData): Promise<Product> => {
    const response = await httpPost<{ data: Product }>("/admin/products", payload);

    return response.data;
  },

  /** Multipart edit; the API exposes POST for browsers that cannot PUT a file. */
  updateProduct: async (productId: number, payload: FormData): Promise<Product> => {
    const response = await httpPost<{ data: Product }>(`/admin/products/${productId}`, payload);

    return response.data;
  },

  deleteProduct: (productId: number): Promise<void> =>
    httpDelete<void>(`/admin/products/${productId}`),

  brands: async (): Promise<Brand[]> => {
    const response = await httpGet<{ data: Brand[] }>("/admin/brands");

    return response.data;
  },

  createBrand: async (payload: FormData): Promise<Brand> => {
    const response = await httpPost<{ data: Brand }>("/admin/brands", payload);

    return response.data;
  },

  /** Multipart edit via POST + `_method=PUT`, since browsers cannot PUT a file body. */
  updateBrand: async (brandId: number, payload: FormData): Promise<Brand> => {
    payload.append("_method", "PUT");
    const response = await httpPost<{ data: Brand }>(`/admin/brands/${brandId}`, payload);

    return response.data;
  },

  deleteBrand: (brandId: number): Promise<void> => httpDelete<void>(`/admin/brands/${brandId}`),

  users: (query: AdminUserQuery = {}) =>
    httpGet<Paginated<User>>("/admin/users", {
      params: toQueryParams({ search: query.search, role: query.role, page: query.page }),
    }),

  updateUserRole: async (userId: number, role: UserRole): Promise<User> => {
    const response = await httpPut<{ data: User }>(`/admin/users/${userId}/role`, { role });

    return response.data;
  },

  deleteUser: (userId: number): Promise<void> => httpDelete<void>(`/admin/users/${userId}`),
};
