"use client";

import { useState } from "react";

interface AuthApiResult {
  readonly ok: boolean;
  readonly errorMessage?: string;
}

export function useAuthApi() {
  const [isLoading, setIsLoading] = useState(false);

  async function login(
    identifier: string,
    password: string,
  ): Promise<AuthApiResult> {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const body = (await response.json()) as {
        success?: boolean;
        error?: { message?: string };
      };
      if (!response.ok || !body.success) {
        return {
          ok: false,
          errorMessage:
            body.error?.message ??
            "Username/email atau kata sandi tidak valid.",
        };
      }
      return { ok: true };
    } catch {
      return {
        ok: false,
        errorMessage: "Tidak dapat terhubung ke layanan autentikasi SSO.",
      };
    } finally {
      setIsLoading(false);
    }
  }

  async function logout(): Promise<void> {
    setIsLoading(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return { isLoading, login, logout };
}
