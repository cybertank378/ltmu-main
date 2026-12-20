"use client";

import { type SubmitEvent, useState } from "react";
import type { CmsLocaleCode } from "@/modules/cms/domain/value-objects/CmsLocale";
import { SectionHeading } from "@/sections/landing/atoms/SectionHeading";
import { Button } from "@/shared-ui/components/Button";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

interface ContactLeadSectionProps {
  readonly content: Record<string, unknown>;
  readonly locale: CmsLocaleCode;
  readonly onSubmitLead?: (payload: {
    readonly name: string;
    readonly email: string;
    readonly subject: string;
    readonly message: string;
    readonly locale: CmsLocaleCode;
  }) => Promise<{ readonly ok: boolean; readonly message: string }>;
}

export function ContactLeadSection({
  content,
  locale,
  onSubmitLead,
}: ContactLeadSectionProps) {
  const eyebrow =
    typeof content.eyebrow === "string" ? content.eyebrow : "Kontak";
  const heading = typeof content.heading === "string" ? content.heading : "";
  const subtitle = typeof content.subtitle === "string" ? content.subtitle : "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setStatusMessage(null);
    try {
      if (onSubmitLead) {
        const res = await onSubmitLead({
          name,
          email,
          subject,
          message,
          locale,
        });
        setStatusMessage(res.message);
        if (res.ok) {
          setName("");
          setEmail("");
          setSubject("");
          setMessage("");
        }
      } else {
        setStatusMessage(
          locale === "en"
            ? "Thank you! Your inquiry has been recorded."
            : "Terima kasih! Pesan Anda telah kami catat.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <SectionHeading eyebrow={eyebrow} heading={heading} subtitle={subtitle} />
      <form
        onSubmit={handleSubmit}
        className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <TextField
          id="lead-name"
          label={locale === "en" ? "Full Name" : "Nama Lengkap"}
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <TextField
          id="lead-email"
          label="Email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <div className="sm:col-span-2">
          <TextField
            id="lead-subject"
            label={locale === "en" ? "Subject" : "Subjek"}
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <TextAreaField
            id="lead-message"
            label={locale === "en" ? "Message" : "Pesan"}
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>
        {statusMessage ? (
          <output className="sm:col-span-2 block rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900">
            {statusMessage}
          </output>
        ) : null}
        <div className="sm:col-span-2 flex justify-end">
          <Button type="submit" isLoading={submitting}>
            {locale === "en" ? "Send Inquiry" : "Kirim Pesan"}
          </Button>
        </div>
      </form>
    </section>
  );
}
