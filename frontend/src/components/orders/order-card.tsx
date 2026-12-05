import { ChevronLeft, Package } from "lucide-react";
import Link from "next/link";

import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { formatDate, formatPrice } from "@/lib/format";
import type { Order } from "@/types/models";

export function OrderCard({ order }: { order: Order }) {
  return (
    <Link
      href={`/orders/${order.id}`}
      className="group block rounded-3xl border border-line/70 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/15 hover:shadow-[0_20px_45px_-32px_rgba(11,11,15,0.5)] sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-ink/[0.04] text-ink/50">
            <Package className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-bold text-ink">{order.order_number}</p>
            <p className="mt-0.5 text-[11px] text-muted">{formatDate(order.created_at)}</p>
          </div>
        </div>

        <OrderStatusBadge status={order.status} />
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line/60 pt-4">
        <div className="text-xs text-muted">
          <span className="font-semibold text-ink">{order.items_count ?? 0}</span> قطعة
          <span className="mx-2 text-line">|</span>
          {formatPrice(order.total_amount)}
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink/50 transition group-hover:text-accent">
          التفاصيل
          <ChevronLeft className="size-3.5" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
