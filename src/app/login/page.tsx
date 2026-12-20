import { Building2, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminLoginForm } from "@/sections/auth/organisms/AdminLoginForm";
import { getAdminSession } from "@/security/adminSession";

export const metadata: Metadata = {
  title: "Masuk Admin CMS | LTMNU Kota Tangerang",
  description:
    "Halaman autentikasi pengelola CMS Portal Resmi LTMNU Kota Tangerang.",
};

async function RedirectIfAuthenticated() {
  const actor = await getAdminSession();
  if (actor) {
    redirect("/dashboard");
  }
  return null;
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f8f5] px-4 py-10 text-slate-900">
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </Suspense>
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ltmnu-950 text-amber-300 shadow-sm">
            <Building2 size={24} aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-bold tracking-tight text-slate-950">
            CMS LTMNU Kota Tangerang
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Masuk dengan akun pengurus resmi Takmir Digital (SSO) untuk
            mengelola konten, program, dan transparansi keuangan.
          </p>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <AdminLoginForm />
        </section>

        <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
          <ShieldCheck
            size={14}
            className="text-ltmnu-800"
            aria-hidden="true"
          />
          <span>Terintegrasi SSO Takmir Digital &amp; JWT HttpOnly Cookie</span>
        </div>
      </div>
    </main>
  );
}
