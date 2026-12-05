import { httpGet, httpPost } from "@/services/api/client";
import { ensureCsrfCookie } from "@/services/api/csrf";
import type { AuthSession, User } from "@/types/models";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone?: string;
  password: string;
  password_confirmation: string;
}

export const authApi = {
  login: async (payload: LoginPayload) => {
    await ensureCsrfCookie();

    return httpPost<AuthSession>("/auth/login", payload);
  },

  register: async (payload: RegisterPayload) => {
    await ensureCsrfCookie();

    return httpPost<AuthSession>("/auth/register", payload);
  },

  me: () => httpGet<{ user: User }>("/auth/me"),

  logout: async () => {
    await ensureCsrfCookie();

    return httpPost<{ message: string }>("/auth/logout");
  },
};
