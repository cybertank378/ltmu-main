"use client";

import { type SubmitEvent, useState } from "react";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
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
    <Card>
      <form onSubmit={handleSubmit} className="space-y-4">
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
        />

        {errorMessage ? (
          <output className="block rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
            {errorMessage}
          </output>
        ) : null}

        <Button type="submit" fullWidth disabled={isSubmitting}>
          {isSubmitting ? "Memverifikasi SSO..." : "Masuk dengan Akun Takmir"}
        </Button>
      </form>
    </Card>
  );
}
