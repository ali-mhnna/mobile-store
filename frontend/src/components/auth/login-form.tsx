"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { getErrorMessage, getFieldErrors } from "@/lib/errors";
import { useAuthStore } from "@/stores/auth.store";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTo = searchParams.get("next");
  const safeRedirect = redirectTo?.startsWith("/") ? redirectTo : "/";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setErrors({});

    const validationErrors: Record<string, string> = {};

    if (!email.trim()) {
      validationErrors.email = "أدخل البريد الإلكتروني.";
    }

    if (!password) {
      validationErrors.password = "أدخل كلمة المرور.";
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const user = await login({ email: email.trim(), password });
      router.replace(user.role === "admin" && safeRedirect === "/" ? "/admin" : safeRedirect);
    } catch (error) {
      const serverErrors = getFieldErrors(error);

      if (Object.keys(serverErrors).length > 0) {
        setErrors(
          Object.fromEntries(
            Object.entries(serverErrors).map(([field, messages]) => [field, messages[0]]),
          ),
        );
      } else {
        setSubmitError(getErrorMessage(error));
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Field label="البريد الإلكتروني" htmlFor="email" error={errors.email} required>
        <Input
          id="email"
          type="email"
          dir="ltr"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          invalid={Boolean(errors.email)}
        />
      </Field>

      <Field label="كلمة المرور" htmlFor="password" error={errors.password} required>
        <Input
          id="password"
          type="password"
          dir="ltr"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="••••••••"
          autoComplete="current-password"
          invalid={Boolean(errors.password)}
        />
      </Field>

      {submitError ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700" role="alert">
          {submitError}
        </p>
      ) : null}

      <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
        تسجيل الدخول
      </Button>

      <p className="text-center text-xs text-muted">
        ليس لديك حساب؟{" "}
        <Link href="/register" className="font-semibold text-accent hover:underline">
          أنشئ حساباً جديداً
        </Link>
      </p>

      <div className="rounded-xl border border-dashed border-line bg-paper/60 px-3 py-2.5 text-center text-[10px] leading-5 text-muted">
        حساب تجريبي: customer@mobistore.test / password
        <br />
        حساب الإدارة: admin@mobistore.test / password
      </div>
    </form>
  );
}
