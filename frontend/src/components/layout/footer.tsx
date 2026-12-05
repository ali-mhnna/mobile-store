import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { NAV_LINKS } from "@/lib/constants";

const SUPPORT_LINKS = [
  { href: "/orders", label: "تتبع طلبك" },
  { href: "/cart", label: "سلة المشتريات" },
  { href: "/login", label: "تسجيل الدخول" },
];

export function Footer() {
  return (
    <footer className="mt-20 bg-ink text-paper">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo tone="paper" />
          <p className="mt-4 max-w-sm text-sm leading-7 text-paper/50">
            أجهزة أصلية مختارة بعناية من آبل وسامسونج وشاومي، مع ضمان معتمد ودفع
            عند الاستلام بعد فحص الجهاز.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-paper/70">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            الدفع عند الاستلام متاح في جميع المحافظات
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold">روابط سريعة</h3>
          <ul className="mt-4 space-y-2.5">
            {[...NAV_LINKS, ...SUPPORT_LINKS].slice(0, 5).map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-paper/50 transition hover:text-paper"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold">تواصل معنا</h3>
          <ul className="mt-4 space-y-3 text-sm text-paper/50">
            <li className="flex items-center gap-2.5">
              <Phone className="size-4 text-accent" aria-hidden />
              0100 000 0000
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="size-4 text-accent" aria-hidden />
              hello@mobistore.test
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin className="size-4 text-accent" aria-hidden />
              القاهرة، مصر
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-paper/35">
        © {new Date().getFullYear()} موبي ستور — جميع الحقوق محفوظة.
      </div>
    </footer>
  );
}
