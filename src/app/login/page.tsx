import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminLoginSection } from "@/sections/auth/pages/AdminLoginSection";
import { getAdminSession } from "@/security/adminSession";

export const metadata: Metadata = {
  title: "Masuk Admin CMS",
  description:
    "Halaman autentikasi pengelola CMS Portal Resmi LTMNU Kota Tangerang.",
  robots: {
    index: false,
    follow: false,
  },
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
    <>
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </Suspense>
      <AdminLoginSection />
    </>
  );
}
