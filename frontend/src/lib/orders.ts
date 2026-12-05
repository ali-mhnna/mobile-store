import type { OrderStatus } from "@/types/models";

export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["shipping", "cancelled"],
  shipping: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

export function allowedTransitions(status: OrderStatus): OrderStatus[] {
  return ORDER_TRANSITIONS[status];
}

export function canCustomerCancel(status: OrderStatus): boolean {
  return status === "pending";
}
