"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { getErrorMessage, getFieldErrors } from "@/lib/errors";
import { useAuthStore } from "@/stores/auth.store";

interface RegisterValues {
  name: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
}

const INITIAL_VALUES: RegisterValues = {
  name: "",
  email: "",
  phone: "",
  password: "",
  password_confirmation: "",
};

export function RegisterForm() {
  const router = useRouter();
  const register = useAuthStore((state) => state.register);

  const [values, setValues] = useState<RegisterValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: keyof RegisterValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];

      return next;
    });
  }

  function validate(): Record<string, string> {
    const nextErrors: Record<string, string> = {};

    if (values.name.trim().length < 3) {
      nextErrors.name = "اكتب اسمك الكامل.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = "أدخل بريداً إلكترونياً صحيحاً.";
    }

    if (values.password.length < 8) {
      nextErrors.password = "كلمة المرور 8 أحرف على الأقل.";
    }

    if (values.password !== values.password_confirmation) {
      nextErrors.password_confirmation = "كلمتا المرور غير متطابقتين.";
    }

    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim() || undefined,
        password: values.password,
        password_confirmation: values.password_confirmation,
      });

      router.replace("/");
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
      <Field label="الاسم الكامل" htmlFor="name" error={errors.name} required>
        <Input
          id="name"
          value={values.name}
          onChange={(event) => updateField("name", event.target.value)}
          placeholder="اسمك الكامل"
          autoComplete="name"
          invalid={Boolean(errors.name)}
        />
      </Field>

      <Field label="البريد الإلكتروني" htmlFor="email" error={errors.email} required>
        <Input
          id="email"
          type="email"
          dir="ltr"
          value={values.email}
          onChange={(event) => updateField("email", event.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          invalid={Boolean(errors.email)}
        />
      </Field>

      <Field label="رقم الهاتف (اختياري)" htmlFor="phone" error={errors.phone}>
        <Input
          id="phone"
          value={values.phone}
          onChange={(event) => updateField("phone", event.target.value)}
          placeholder="01XXXXXXXXX"
          inputMode="tel"
          autoComplete="tel"
        />
      </Field>

      <Field label="كلمة المرور" htmlFor="password" error={errors.password} required>
        <Input
          id="password"
          type="password"
          dir="ltr"
          value={values.password}
          onChange={(event) => updateField("password", event.target.value)}
          placeholder="8 أحرف على الأقل"
          autoComplete="new-password"
          invalid={Boolean(errors.password)}
        />
      </Field>

      <Field
        label="تأكيد كلمة المرور"
        htmlFor="password_confirmation"
        error={errors.password_confirmation}
        required
      >
        <Input
          id="password_confirmation"
          type="password"
          dir="ltr"
          value={values.password_confirmation}
          onChange={(event) => updateField("password_confirmation", event.target.value)}
          placeholder="أعد كتابة كلمة المرور"
          autoComplete="new-password"
          invalid={Boolean(errors.password_confirmation)}
        />
      </Field>

      {submitError ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700" role="alert">
          {submitError}
        </p>
      ) : null}

      <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
        إنشاء الحساب
      </Button>

      <p className="text-center text-xs text-muted">
        لديك حساب بالفعل؟{" "}
        <Link href="/login" className="font-semibold text-accent hover:underline">
          تسجيل الدخول
        </Link>
      </p>
    </form>
  );
}