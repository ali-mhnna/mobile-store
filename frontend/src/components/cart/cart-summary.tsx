import type { ReactNode } from "react";

import { formatPrice } from "@/lib/format";

interface CartSummaryProps {
  totalPrice: number;
  totalItems: number;
  children: ReactNode;
}

export function CartSummary({ totalPrice, totalItems, children }: CartSummaryProps) {
  return (
    <aside className="h-fit rounded-3xl border border-line/70 bg-white p-5 lg:sticky lg:top-24">
      <h2 className="text-sm font-bold text-ink">ملخص الطلب</h2>

      <dl className="mt-4 space-y-2.5 text-xs">
        <div className="flex items-center justify-between">
          <dt className="text-muted">عدد القطع</dt>
          <dd className="font-semibold text-ink">{totalItems}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-muted">الإجمالي الفرعي</dt>
          <dd className="font-semibold text-ink">{formatPrice(totalPrice)}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-muted">التوصيل</dt>
          <dd className="font-semibold text-emerald-600">مجاني</dd>
        </div>
      </dl>

      <div className="mt-4 flex items-center justify-between border-t border-line/70 pt-4">
        <span className="text-sm font-bold text-ink">الإجمالي</span>
        <span className="text-lg font-bold tracking-tight text-ink">
          {formatPrice(totalPrice)}
        </span>
      </div>

      <div className="mt-5">{children}</div>

      <p className="mt-4 rounded-xl bg-paper/80 px-3 py-2.5 text-center text-[10px] leading-5 text-muted">
        الدفع نقداً عند الاستلام — يمكنك فحص الجهاز قبل الدفع.
      </p>
    </aside>
  );
}
