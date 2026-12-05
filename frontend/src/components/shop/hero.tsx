"use client";

import { BadgeCheck, MoveLeft, ShieldCheck, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

import { buttonStyles } from "@/components/ui/button";

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function Hero() {
  return (
    <section className="container-page pt-5">
      <div className="relative overflow-hidden rounded-[2.25rem] bg-ink px-6 pb-12 pt-12 sm:px-10 lg:px-14 lg:py-16">
        <div
          className="pointer-events-none absolute -end-24 -top-28 size-[26rem] rounded-full bg-accent/25 blur-[130px]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-32 start-1/4 size-72 rounded-full bg-sky-500/10 blur-[110px]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
          aria-hidden
        />

        <div className="relative grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="max-w-xl">
            <motion.span
              custom={0}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 text-[11px] font-semibold text-paper/80 backdrop-blur"
            >
              <Sparkles className="size-3.5 text-accent" aria-hidden />
              الدفع عند الاستلام · ضمان معتمد
            </motion.span>

            <motion.h1
              custom={0.08}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mt-6 text-4xl font-bold leading-[1.15] tracking-tight text-paper sm:text-5xl lg:text-[3.4rem]"
            >
              هاتفك القادم،
              <br />
              بين يديك <span className="text-accent">غداً.</span>
            </motion.h1>

            <motion.p
              custom={0.16}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mt-5 max-w-md text-sm leading-7 text-paper/55 sm:text-base"
            >
              آيفون، سامسونج وشاومي الأصلية — أسعار واضحة، فحص قبل الدفع، وتوصيل
              سريع لباب منزلك.
            </motion.p>

            <motion.div
              custom={0.24}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link href="/products" className={buttonStyles({ size: "lg" })}>
                تسوّق الآن
                <MoveLeft className="size-4" aria-hidden />
              </Link>
              <Link
                href="/orders"
                className={buttonStyles({
                  variant: "outline",
                  size: "lg",
                  className: "border-white/20 text-paper hover:border-white/40 hover:bg-white/5",
                })}
              >
                تتبّع طلبك
              </Link>
            </motion.div>

            <motion.dl
              custom={0.32}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6"
            >
              {[
                { term: "3", label: "علامات عالمية" },
                { term: "12", label: "شهر ضمان" },
                { term: "COD", label: "دفع عند الاستلام" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xl font-bold text-paper">{stat.term}</dt>
                  <dd className="mt-0.5 text-[11px] text-paper/45">{stat.label}</dd>
                </div>
              ))}
            </motion.dl>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-md"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-white/10 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)]">
              <Image
                src="/images/hero-phones.jpg"
                alt="هواتف آيفون وسامسونج وشاومي"
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
            </div>

            <div className="absolute -start-3 top-6 animate-float rounded-2xl border border-white/10 bg-ink/80 px-3.5 py-2.5 shadow-xl backdrop-blur-md sm:-start-6">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-emerald-400" aria-hidden />
                <div>
                  <p className="text-[11px] font-bold text-paper">ضمان 12 شهر</p>
                  <p className="text-[9px] text-paper/40">وكيل معتمد</p>
                </div>
              </div>
            </div>

            <div
              className="absolute -end-2 bottom-6 animate-float rounded-2xl border border-white/10 bg-paper px-3.5 py-2.5 shadow-xl"
              style={{ animationDelay: "1.2s" }}
            >
              <div className="flex items-center gap-2">
                <BadgeCheck className="size-4 text-accent" aria-hidden />
                <div>
                  <p className="text-[11px] font-bold text-ink">افحص قبل الدفع</p>
                  <p className="text-[9px] text-muted">عند الاستلام</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
