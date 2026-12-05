import type { OrderStatus, UserRole } from "@/types/models";

export const APP_NAME = "موبي ستور";
export const CURRENCY = "ج.م";

/** Fired by the axios client when a stored token is rejected with a 401. */
export const AUTH_EXPIRED_EVENT = "mobistore:auth-expired";

export interface OrderStatusMeta {
  label: string;
  description: string;
  /** Tailwind classes for the status pill. */
  badge: string;
  dot: string;
}

export const ORDER_STATUS_META: Record<OrderStatus, OrderStatusMeta> = {
  pending: {
    label: "قيد المراجعة",
    description: "طلبك وصلنا وسيتم تأكيده هاتفياً.",
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
  },
  shipping: {
    label: "قيد التوصيل",
    description: "الطلب مع مندوب التوصيل وفي طريقه إليك.",
    badge: "bg-sky-50 text-sky-700 ring-sky-200",
    dot: "bg-sky-500",
  },
  delivered: {
    label: "تم التوصيل",
    description: "تم تسليم الطلب واستلام المبلغ.",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "ملغي",
    description: "تم إلغاء هذا الطلب.",
    badge: "bg-rose-50 text-rose-700 ring-rose-200",
    dot: "bg-rose-500",
  },
};

export const USER_ROLE_META: Record<UserRole, { label: string; badge: string; description: string }> = {
  admin: {
    label: "مدير",
    badge: "bg-ink text-paper ring-ink",
    description: "وصول كامل للوحة التحكم والطلبات والمنتجات والمستخدمين.",
  },
  user: {
    label: "عميل",
    badge: "bg-white text-ink/60 ring-line",
    description: "يتسوق ويطلب فقط، بلا وصول إلى لوحة التحكم.",
  },
};

export const SORT_OPTIONS = [
  { value: "latest", label: "الأحدث أولاً" },
  { value: "price_asc", label: "السعر: من الأقل" },
  { value: "price_desc", label: "السعر: من الأعلى" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];

export const BRAND_ACCENTS: Record<string, { from: string; to: string; glow: string }> = {
  apple: { from: "#3b3b45", to: "#101014", glow: "#9aa0b5" },
  samsung: { from: "#20364f", to: "#0b1420", glow: "#5aa2ff" },
  xiaomi: { from: "#4a2415", to: "#180d08", glow: "#ff8a4c" },
};

export const DEFAULT_BRAND_ACCENT = { from: "#33333c", to: "#101014", glow: "#b9b3a6" };

export const NAV_LINKS = [
  { href: "/", label: "الرئيسية" },
  { href: "/products", label: "المتجر" },
  { href: "/orders", label: "طلباتي" },
];
