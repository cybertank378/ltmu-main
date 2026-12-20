import { getCmsContainer } from "@/core/di/container";
import { ContactInboxManager } from "@/sections/contact/organisms/ContactInboxManager";
import { requireAdminSession } from "@/security/adminSession";

export default async function DashboardKotakMasukPage() {
  await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const { contactRepository } = getCmsContainer();
  const submissions = await contactRepository.list(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
          Kotak Masuk &amp; Pendaftaran Takmir
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Pantau pesan publik dan pengajuan pendaftaran takmir masjid dari
          halaman /kontak.
        </p>
      </div>
      <ContactInboxManager submissions={submissions} />
    </div>
  );
}
