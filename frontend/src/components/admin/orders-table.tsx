"use client";

import Link from "next/link";

import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { Select } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import { ORDER_STATUS_META } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";
import { allowedTransitions } from "@/lib/orders";
import type { Order, OrderStatus } from "@/types/models";

interface OrdersTableProps {
  orders: Order[];
  pendingOrderId: number | null;
  onStatusChange: (orderId: number, status: OrderStatus) => void;
}

export function OrdersTable({ orders, pendingOrderId, onStatusChange }: OrdersTableProps) {
  return (
    <div className="overflow-x-auto rounded-3xl border border-line/70 bg-white">
      <table className="w-full min-w-[46rem] text-start text-xs">
        <thead>
          <tr className="border-b border-line/70 text-[10px] uppercase tracking-wider text-muted">
            <th className="px-5 py-3.5 text-start font-semibold">الطلب</th>
            <th className="px-5 py-3.5 text-start font-semibold">العميل</th>
            <th className="px-5 py-3.5 text-start font-semibold">التاريخ</th>
            <th className="px-5 py-3.5 text-start font-semibold">الإجمالي</th>
            <th className="px-5 py-3.5 text-start font-semibold">الحالة</th>
            <th className="px-5 py-3.5 text-start font-semibold">تحديث</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line/60">
          {orders.map((order) => {
            const transitions = allowedTransitions(order.status);
            const isPending = pendingOrderId === order.id;

            return (
              <tr key={order.id} className={cn("transition", isPending && "opacity-60")}>
                <td className="px-5 py-4">
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="font-bold text-ink hover:text-accent"
                  >
                    {order.order_number}
                  </Link>
                  <p className="mt-0.5 text-[10px] text-muted">
                    {order.items_count ?? 0} قطعة
                  </p>
                </td>
                <td className="px-5 py-4">
                  <p className="font-semibold text-ink">{order.full_name}</p>
                  <p className="mt-0.5 text-[10px] text-muted" dir="ltr">
                    {order.phone}
                  </p>
                </td>
                <td className="px-5 py-4 text-ink/60">{formatDate(order.created_at)}</td>
                <td className="px-5 py-4 font-semibold text-ink">
                  {formatPrice(order.total_amount)}
                </td>
                <td className="px-5 py-4">
                  <OrderStatusBadge status={order.status} />
                </td>
                <td className="px-5 py-4">
                  {transitions.length === 0 ? (
                    <span className="text-[10px] text-muted">
                      {ORDER_STATUS_META[order.status].description}
                    </span>
                  ) : (
                    <Select
                      value=""
                      disabled={isPending}
                      onChange={(event) =>
                        onStatusChange(order.id, event.target.value as OrderStatus)
                      }
                      className="h-9 min-w-32 text-[11px]"
                      aria-label={`تحديث حالة الطلب ${order.order_number}`}
                    >
                      <option value="" disabled>
                        تغيير الحالة
                      </option>
                      {transitions.map((status) => (
                        <option key={status} value={status}>
                          {ORDER_STATUS_META[status].label}
                        </option>
                      ))}
                    </Select>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
