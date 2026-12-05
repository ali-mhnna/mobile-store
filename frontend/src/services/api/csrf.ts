import axios from "axios";

import { API_ORIGIN } from "@/services/api/client";

const csrfClient = axios.create({
  baseURL: API_ORIGIN,
  timeout: 20_000,
  withCredentials: true,
});

let pending: Promise<void> | null = null;

/**
 * Laravel writes the XSRF-TOKEN cookie on this call; axios then sends it as the
 * X-XSRF-TOKEN header. Required once before login/register/logout.
 */
export function ensureCsrfCookie(): Promise<void> {
  if (!pending) {
    pending = csrfClient
      .get("/sanctum/csrf-cookie")
      .then(() => undefined)
      .finally(() => {
        pending = null;
      });
  }

  return pending;
}
