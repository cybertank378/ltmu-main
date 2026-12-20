"use client";

import { Lock, LogIn, User } from "lucide-react";
import { useActionState } from "react";
import {
  type LoginActionState,
  loginAction,
} from "@/modules/auth/presentation/actions/AuthActions";
import { Button } from "@/shared-ui/components/Button";
import TextField from "@/shared-ui/components/TextField";

const INITIAL_STATE: LoginActionState = {
  ok: false,
  message: null,
};

export function AdminLoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE,
  );

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <TextField
        id="admin-login-identifier"
        name="identifier"
        type="text"
        label="Username atau Email"
        placeholder="username atau email pengurus"
        autoComplete="username"
        required
        leftIcon={User}
        error={state.fieldErrors?.identifier}
        disabled={isPending}
      />

      <TextField
        id="admin-login-password"
        name="password"
        type="password"
        label="Kata Sandi"
        placeholder="Masukkan kata sandi Anda"
        autoComplete="current-password"
        required
        leftIcon={Lock}
        enablePasswordToggle
        error={state.fieldErrors?.password}
        disabled={isPending}
      />

      {state.message ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
        >
          {state.message}
        </div>
      ) : null}

      <Button
        type="submit"
        size="lg"
        fullWidth
        leftIcon={LogIn}
        isLoading={isPending}
      >
        {isPending ? "Memverifikasi Sesi..." : "Masuk Portal & CMS LTMNU"}
      </Button>

      <p className="border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
        Pendaftaran akun &amp; pengaturan ulang kata sandi dilakukan melalui{" "}
        <a
          href="https://takmirdigital.ltmnukotatangerang.com"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-ltmnu-800 hover:underline"
        >
          Takmir Digital
        </a>
        .
      </p>
    </form>
  );
}
