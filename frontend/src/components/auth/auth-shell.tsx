import { BadgeCheck, ShieldCheck, Truck } from "lucide-react";
import type { ReactNode } from "react";

import { Logo } from "@/components/layout/logo";

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
}

const HEADLINE = "جهازك القادم على بُعد خطوة واحدة.";

const BENEFITS = [
  { icon: Truck, label: "توصيل سريع خلال 48 ساعة" },
  { icon: ShieldCheck, label: "ضمان معتمد 12 شهراً" },
  { icon: BadgeCheck, label: "الدفع عند الاستلام" },
] as const;

const LENSES = [
  { x: 38, y: 38 },
  { x: 70, y: 38 },
  { x: 38, y: 70 },
] as const;

type StopTone = "accent" | "paper" | "ink";

const STOP_TONE_CLASS: Record<StopTone, string> = {
  accent: "text-accent",
  paper: "text-paper",
  ink: "text-ink",
};

/** Gradient stop that reads its colour from the existing Tailwind tokens. */
function Stop({
  offset,
  tone,
  opacity = 1,
}: {
  offset: string;
  tone: StopTone;
  opacity?: number;
}) {
  return (
    <stop
      offset={offset}
      className={STOP_TONE_CLASS[tone]}
      stopColor="currentColor"
      stopOpacity={opacity}
    />
  );
}

/** One phone (back view) drawn in a 180×380 box, placed with `transform`. */
function Phone({ gradient, transform }: { gradient: string; transform: string }) {
  return (
    <g transform={transform}>
      <rect width="180" height="380" rx="34" className="fill-ink" />
      <rect width="180" height="380" rx="34" fill={`url(#${gradient})`} />
      <rect width="180" height="380" rx="34" fill="url(#auth-phone-sheen)" />
      <rect
        x="0.75"
        y="0.75"
        width="178.5"
        height="378.5"
        rx="33.5"
        fill="none"
        className="stroke-paper/25"
        strokeWidth="1.5"
      />
      <rect x="179" y="104" width="4" height="52" rx="2" className="fill-paper/30" />

      <rect
        x="14"
        y="14"
        width="80"
        height="80"
        rx="24"
        className="fill-ink/70 stroke-paper/20"
        strokeWidth="1"
      />
      {LENSES.map((lens) => (
        <g key={`${lens.x}-${lens.y}`}>
          <circle
            cx={lens.x}
            cy={lens.y}
            r="14"
            className="fill-ink stroke-paper/30"
            strokeWidth="2"
          />
          <circle cx={lens.x} cy={lens.y} r="6" className="fill-accent/40" />
        </g>
      ))}
      <circle cx="71" cy="71" r="5" className="fill-paper/60" />
    </g>
  );
}

/** Three phones in a fan. The SVG scales to whatever space the panel gives it. */
function PhoneShowcase() {
  return (
    <svg
      viewBox="0 0 600 440"
      preserveAspectRatio="xMidYMax meet"
      className="h-full w-full"
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id="auth-phone-accent" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" tone="accent" />
          <Stop offset="0.55" tone="accent" opacity={0.45} />
          <Stop offset="1" tone="ink" />
        </linearGradient>
        <linearGradient id="auth-phone-paper" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" tone="paper" opacity={0.4} />
          <Stop offset="0.5" tone="paper" opacity={0.12} />
          <Stop offset="1" tone="ink" />
        </linearGradient>
        <linearGradient id="auth-phone-dusk" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" tone="accent" opacity={0.5} />
          <Stop offset="0.6" tone="ink" />
          <Stop offset="1" tone="ink" />
        </linearGradient>
        <linearGradient id="auth-phone-sheen" x1="0" y1="1" x2="1" y2="0">
          <Stop offset="0" tone="paper" opacity={0} />
          <Stop offset="0.5" tone="paper" opacity={0.14} />
          <Stop offset="1" tone="paper" opacity={0} />
        </linearGradient>
        <radialGradient id="auth-phone-glow">
          <Stop offset="0" tone="accent" opacity={0.35} />
          <Stop offset="1" tone="accent" opacity={0} />
        </radialGradient>
        <radialGradient id="auth-phone-floor">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="300" cy="220" r="220" fill="url(#auth-phone-glow)" />
      <ellipse cx="300" cy="428" rx="230" ry="12" fill="url(#auth-phone-floor)" />

      <Phone
        gradient="auth-phone-paper"
        transform="translate(78 92) rotate(-8 79 167) scale(0.88)"
      />
      <Phone
        gradient="auth-phone-dusk"
        transform="translate(364 92) rotate(8 79 167) scale(0.88)"
      />
      <Phone gradient="auth-phone-accent" transform="translate(210 28)" />
    </svg>
  );
}

export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    // 30% form / 70% visual from lg up. The form column comes first in the DOM,
    // so in an RTL page it sits on the right. Below lg it is a single column.
    <div className="grid min-h-dvh bg-white lg:grid-cols-[minmax(24rem,30%)_1fr]">
      <section className="flex flex-col">
        {/* Compact brand banner for phones and tablets */}
        <div className="relative overflow-hidden rounded-b-[2rem] bg-ink px-6 pb-8 pt-6 text-paper sm:px-10 lg:hidden">
          <div
            className="pointer-events-none absolute -end-12 -top-16 size-48 rounded-full bg-accent/25 blur-3xl"
            aria-hidden
          />
          <div className="relative">
            <Logo tone="paper" />
          </div>
          <p className="relative mt-5 text-lg font-bold leading-snug">{HEADLINE}</p>
        </div>

        <div className="flex flex-1 flex-col justify-center px-6 py-8 sm:px-10 lg:px-9 lg:py-12 xl:px-12">
          <div className="mx-auto w-full max-w-md lg:max-w-sm">
            <h1 className="text-2xl font-bold text-ink">{title}</h1>
            <p className="mb-7 mt-2 text-sm leading-6 text-muted">{description}</p>
            {children}
          </div>
        </div>
      </section>

      {/* Visual panel (desktop only), stays in view while the form scrolls */}
      <aside className="relative hidden overflow-hidden rounded-[2rem] bg-ink text-paper lg:sticky lg:top-3 lg:m-3 lg:flex lg:h-[calc(100dvh-1.5rem)] lg:min-h-[34rem] lg:flex-col lg:gap-8 lg:self-start lg:p-10 xl:p-14">
        <div
          className="pointer-events-none absolute -end-24 -top-32 size-[28rem] rounded-full bg-accent/25 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-40 -start-24 size-[24rem] rounded-full bg-accent/15 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:26px_26px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
          aria-hidden
        />

        <div className="relative">
          <Logo tone="paper" />
        </div>

        <div className="relative max-w-xl">
          <h2 className="text-balance text-4xl font-bold leading-[1.3] xl:text-5xl">
            {HEADLINE}
          </h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-paper/60">
            تابع طلباتك، احفظ سلتك، واستفد من عروض حصرية لأعضاء المتجر.
          </p>
        </div>

        <div className="relative min-h-0 flex-1">
          <PhoneShowcase />
        </div>

        <ul className="relative grid grid-cols-3 gap-4 border-t border-paper/10 pt-6 text-xs leading-5 text-paper/70">
          {BENEFITS.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-paper/10">
                <Icon className="size-4 text-accent" aria-hidden />
              </span>
              {label}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}