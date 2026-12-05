import { CURRENCY } from "@/lib/constants";

const priceFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

/** 54999 -> "54,999 ج.م" */
export function formatPrice(value: number): string {
  return `${priceFormatter.format(Math.round(value))} ${CURRENCY}`;
}

const dateFormatter = new Intl.DateTimeFormat("ar-EG", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** ISO timestamp -> "2 ديسمبر 2026" (falls back to the raw value when invalid). */
export function formatDate(value: string | null | undefined): string {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

export function formatCount(value: number, singular: string, plural: string): string {
  return `${value} ${value === 1 ? singular : plural}`;
}
