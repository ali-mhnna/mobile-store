import axios, { type AxiosError, type AxiosRequestConfig } from "axios";

import { AUTH_EXPIRED_EVENT } from "@/lib/constants";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

/** Laravel origin without the API prefix; needed for `/sanctum/csrf-cookie`. */
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1\/?$/, "");

interface LaravelErrorBody {
  message?: string;
  errors?: Record<string, string[]>;
}

/** Normalised error so the UI never has to know axios/Laravel details. */
export class ApiError extends Error {
  readonly status: number;
  readonly errors: Record<string, string[]>;

  constructor(message: string, status: number, errors: Record<string, string[]> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }

  fieldError(field: string): string | undefined {
    return this.errors[field]?.[0];
  }
}

/**
 * The session lives in an httpOnly cookie, so there is no token to attach here:
 * cookies are sent automatically and axios mirrors Laravel's XSRF-TOKEN cookie
 * into the X-XSRF-TOKEN header for unsafe methods.
 */
const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20_000,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
  headers: { Accept: "application/json" },
});

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<LaravelErrorBody>) => {
    const status = error.response?.status ?? 0;

    if (status === 401 && typeof window !== "undefined") {
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }

    const message =
      error.response?.data?.message ??
      (status === 0
        ? "تعذّر الاتصال بالخادم. تأكد من تشغيل الـ API ثم أعد المحاولة."
        : status === 419
          ? "انتهت صلاحية الجلسة، أعد المحاولة."
          : "حدث خطأ غير متوقع، حاول مرة أخرى.");

    return Promise.reject(new ApiError(message, status, error.response?.data?.errors ?? {}));
  },
);

export async function httpGet<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const { data } = await http.get<T>(url, config);

  return data;
}

export async function httpPost<T>(
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  const { data } = await http.post<T>(url, body, config);

  return data;
}

export async function httpPut<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await http.put<T>(url, body);

  return data;
}

export async function httpPatch<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await http.patch<T>(url, body);

  return data;
}

export async function httpDelete<T>(url: string): Promise<T> {
  const { data } = await http.delete<T>(url);

  return data;
}

/** Drops empty filter values so Laravel validation never sees `?search=`. */
export function toQueryParams(
  params: Record<string, string | number | boolean | null | undefined>,
): Record<string, string | number | boolean> {
  return Object.entries(params).reduce<Record<string, string | number | boolean>>(
    (acc, [key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        acc[key] = value;
      }

      return acc;
    },
    {},
  );
}
