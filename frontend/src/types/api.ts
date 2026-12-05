import type { OrderStatus, UserRole } from "@/types/models";

export interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

export interface PaginationMeta {
  current_page: number;
  from: number | null;
  last_page: number;
  links: PaginationLink[];
  path: string;
  per_page: number;
  to: number | null;
  total: number;
}

export interface PaginationLinks {
  first: string | null;
  last: string | null;
  prev: string | null;
  next: string | null;
}

export interface Paginated<T> {
  data: T[];
  links: PaginationLinks;
  meta: PaginationMeta;
}

export interface Resource<T> {
  data: T;
}

export interface ProductQuery {
  brand_id?: number;
  search?: string;
  min_price?: number;
  max_price?: number;
  sort?: string;
  per_page?: number;
  page?: number;
}

export interface AdminOrderQuery {
  status?: OrderStatus;
  page?: number;
}

export interface AdminUserQuery {
  search?: string;
  role?: UserRole;
  page?: number;
}

export interface CreateOrderPayload {
  full_name: string;
  phone: string;
  city: string;
  address: string;
  notes?: string;
}
