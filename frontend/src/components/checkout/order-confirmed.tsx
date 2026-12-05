import { CircleCheckBig } from "lucide-react";
import Link from "next/link";

import { buttonStyles } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import type { Order } from "@/types/models";

export function OrderConfirmed({ order }: { order: Order }) {
  return (
    <div className="mx-auto max-w-lg rounded-[2rem] border border-line/70 bg-white px-6 py-12 text-center">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
        <CircleCheckBig className="size-8" aria-hidden />
      </span>

      <h1 className="mt-6 text-2xl font-bold text-ink">تم استلام طلبك بنجاح</h1>
      <p className="mt-2 text-sm leading-7 text-muted">
        سنتواصل معك هاتفياً لتأكيد الطلب. الدفع نقداً عند الاستلام بعد فحص الجهاز.
      </p>

      <dl className="mt-6 space-y-2 rounded-2xl bg-paper/70 px-4 py-4 text-xs">
        <div className="flex items-center justify-between">
          <dt className="text-muted">رقم الطلب</dt>
          <dd className="font-bold text-ink">{order.order_number}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-muted">الإجمالي</dt>
          <dd className="font-bold text-ink">{formatPrice(order.total_amount)}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-muted">الحالة</dt>
          <dd className="font-bold text-amber-600">{order.status_label}</dd>
        </div>
      </dl>

      <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Link href={`/orders/${order.id}`} className={buttonStyles({ size: "md" })}>
          تفاصيل الطلب
        </Link>
        <Link
          href="/products"
          className={buttonStyles({ variant: "outline", size: "md" })}
        >
          متابعة التسوق
        </Link>
      </div>
    </div>
  );
}
