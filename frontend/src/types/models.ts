export type UserRole = "user" | "admin";

export type OrderStatus = "pending" | "shipping" | "delivered" | "cancelled";

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  /** Present on the admin user list; the API counts the user's orders. */
  orders_count?: number;
  created_at: string | null;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  logo: string | null;
  products_count?: number;
  created_at: string | null;
}

export interface Product {
  id: number;
  brand_id: number;
  brand?: Brand;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  image: string | null;
  specs: Record<string, string> | null;
  is_active: boolean;
  created_at: string | null;
}

export interface CartItem {
  id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product?: Product;
}

export interface Cart {
  id: number;
  items: CartItem[];
  total_items: number;
  total_price: number;
}

export interface OrderProductSummary {
  id: number;
  name: string;
  slug: string;
  image: string | null;
}

export interface OrderItem {
  id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product?: OrderProductSummary;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number;
  status: OrderStatus;
  status_label: string;
  total_amount: number;
  full_name: string;
  phone: string;
  city: string;
  address: string;
  notes: string | null;
  items_count?: number;
  items?: OrderItem[];
  user?: User;
  created_at: string | null;
}

export interface AdminStats {
  total_revenue: number;
  total_orders: number;
  pending_orders: number;
  shipping_orders: number;
  delivered_orders: number;
  cancelled_orders: number;
  low_stock_threshold: number;
  /** The API serialises this nested resource collection as a plain array. */
  low_stock_products: Product[];
}

/** The credential is the httpOnly session cookie; only identity comes back. */
export interface AuthSession {
  user: User;
}
