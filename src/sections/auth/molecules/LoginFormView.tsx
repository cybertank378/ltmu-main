"use client";

import { AlertCircle, LogIn } from "lucide-react";
import { type SubmitEvent, useState } from "react";
import { Button } from "@/shared-ui/components/Button";
import TextField from "@/shared-ui/components/TextField";

interface LoginFormViewProps {
  readonly isSubmitting: boolean;
  readonly errorMessage: string | null;
  readonly onSubmit: (identifier: string, password: string) => Promise<void>;
}

export function LoginFormView({
  isSubmitting,
  errorMessage,
  onSubmit,
}: LoginFormViewProps) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit(identifier, password);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <TextField
        id="login-identifier"
        label="Email atau Username"
        type="text"
        autoComplete="username"
        required
        value={identifier}
        onChange={(e) => setIdentifier(e.target.value)}
        placeholder="takmir@masjid.or.id"
      />

      <TextField
        id="login-password"
        label="Kata Sandi"
        type="password"
        autoComplete="current-password"
        enablePasswordToggle
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Masukkan kata sandi akun Anda"
      />

      {errorMessage ? (
        <output className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
          <AlertCircle
            size={15}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <span className="break-words">{errorMessage}</span>
        </output>
      ) : null}

      <Button
        type="submit"
        size="lg"
        fullWidth
        leftIcon={LogIn}
        isLoading={isSubmitting}
        className="bg-ltmnu-800 text-white shadow-sm hover:bg-ltmnu-900"
      >
        {isSubmitting ? "Memverifikasi SSO..." : "Masuk dengan Akun Takmir"}
      </Button>
    </form>
  );
}
