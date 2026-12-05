import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

const CONTROL_BASE =
  "w-full rounded-2xl border border-line bg-white/80 text-sm text-ink placeholder:text-muted/70 transition focus:border-ink/25 focus:bg-white focus:outline-none focus:ring-4 focus:ring-ink/5 disabled:cursor-not-allowed disabled:opacity-60";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export function Input({ className, invalid, ...props }: InputProps) {
  return (
    <input
      className={cn(
        CONTROL_BASE,
        "h-12 px-4",
        invalid && "border-rose-300 focus:border-rose-400 focus:ring-rose-500/10",
        className,
      )}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export function Textarea({ className, invalid, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        CONTROL_BASE,
        "min-h-28 resize-y px-4 py-3 leading-6",
        invalid && "border-rose-300 focus:border-rose-400 focus:ring-rose-500/10",
        className,
      )}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export function Select({ className, children, invalid, ...props }: SelectProps) {
  return (
    <select
      className={cn(
        CONTROL_BASE,
        "h-11 cursor-pointer px-3.5",
        invalid && "border-rose-300",
        className,
      )}
      aria-invalid={invalid || undefined}
      {...props}
    >
      {children}
    </select>
  );
}
