import type { ContactSubmissionRecord } from "@/modules/contact/domain/interfaces/ContactInterfaces";
import { ContactHeroView } from "@/sections/contact/molecules/ContactHeroView";
import { ContactInboxManager } from "@/sections/contact/organisms/ContactInboxManager";

interface ContactSectionProps {
  readonly submissions: readonly ContactSubmissionRecord[];
}

export function ContactSection({ submissions }: ContactSectionProps) {
  const unreadCount = submissions.filter((s) => s.status === "NEW").length;
  const repliedCount = submissions.filter((s) => s.status === "REPLIED").length;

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
      <ContactHeroView
        total={submissions.length}
        unreadCount={unreadCount}
        repliedCount={repliedCount}
      />
      <ContactInboxManager submissions={submissions} />
    </div>
  );
}
