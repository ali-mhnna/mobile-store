import { BadgeCheck, Truck, Wallet } from "lucide-react";

const PROPS = [
  {
    icon: Truck,
    title: "توصيل سريع",
    description: "خلال 48 ساعة لجميع المحافظات",
  },
  {
    icon: Wallet,
    title: "الدفع عند الاستلام",
    description: "ادفع بعد فحص الجهاز بالكامل",
  },
  {
    icon: BadgeCheck,
    title: "أجهزة أصلية",
    description: "ضمان معتمد 12 شهراً على كل جهاز",
  },
];

export function ValueProps() {
  return (
    <section className="container-page mt-10">
      <div className="grid gap-3 sm:grid-cols-3">
        {PROPS.map((prop) => (
          <div
            key={prop.title}
            className="flex items-start gap-3 rounded-2xl border border-line/70 bg-white/60 px-4 py-4"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink text-paper">
              <prop.icon className="size-[18px]" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">{prop.title}</p>
              <p className="mt-0.5 text-[11px] leading-5 text-muted">{prop.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
