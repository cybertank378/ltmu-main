"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuthApi } from "@/modules/auth/presentation/hooks/useAuthApi";
import { AuthHeader } from "@/sections/auth/atoms/AuthHeader";
import { LoginFormView } from "@/sections/auth/molecules/LoginFormView";
import { Button } from "@/shared-ui/components/Button";

export function LoginView() {
  const router = useRouter();
  const { isLoading, login } = useAuthApi();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleLogin(identifier: string, password: string) {
    setErrorMessage(null);
    const result = await login(identifier, password);
    if (!result.ok) {
      setErrorMessage(result.errorMessage ?? "Login gagal.");
      return;
    }
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-surface)] px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <AuthHeader
          eyebrow="SSO LTMNU Kota Tangerang"
          title="Masuk ke Portal & Takmir Digital"
          subtitle="Satu akun untuk Portal LTMNU, Takmir Digital, dan subdomain Keuangan Premium masjid Anda."
        />
        <LoginFormView
          isSubmitting={isLoading}
          errorMessage={errorMessage}
          onSubmit={handleLogin}
        />
        <div className="flex justify-center">
          <Button variant="ghost" onClick={() => router.push("/")}>
            ← Kembali ke Beranda Portal LTMNU
          </Button>
        </div>
      </div>
    </div>
  );
}
