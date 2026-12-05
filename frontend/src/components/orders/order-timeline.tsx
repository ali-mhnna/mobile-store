import { Check, X } from "lucide-react";

import { cn } from "@/lib/cn";
import { ORDER_STATUS_META } from "@/lib/constants";
import type { OrderStatus } from "@/types/models";

const STEPS: { status: OrderStatus; label: string }[] = [
  { status: "pending", label: "استلام الطلب" },
  { status: "shipping", label: "قيد التوصيل" },
  { status: "delivered", label: "تم التوصيل" },
];

export function OrderTimeline({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-rose-50 px-4 py-3 text-rose-700">
        <span className="grid size-8 place-items-center rounded-full bg-rose-100">
          <X className="size-4" aria-hidden />
        </span>
        <p className="text-xs font-semibold">
          {ORDER_STATUS_META.cancelled.description}
        </p>
      </div>
    );
  }

  const currentIndex = STEPS.findIndex((step) => step.status === status);

  return (
    <ol className="flex items-center">
      {STEPS.map((step, index) => {
        const isDone = index <= currentIndex;
        const isLast = index === STEPS.length - 1;

        return (
          <li key={step.status} className={cn("flex items-center", !isLast && "flex-1")}>
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={cn(
                  "grid size-7 place-items-center rounded-full border text-[10px] font-bold transition",
                  isDone
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-white text-ink/30",
                )}
              >
                {isDone ? <Check className="size-3.5" aria-hidden /> : index + 1}
              </span>
              <span
                className={cn(
                  "whitespace-nowrap text-[10px] font-semibold",
                  isDone ? "text-ink" : "text-ink/35",
                )}
              >
                {step.label}
              </span>
            </div>

            {!isLast ? (
              <span
                className={cn(
                  "mx-2 mb-4 h-0.5 flex-1 rounded-full",
                  index < currentIndex ? "bg-ink" : "bg-line",
                )}
                aria-hidden
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
