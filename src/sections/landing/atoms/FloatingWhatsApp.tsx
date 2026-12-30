"use client";

import { CheckCircle2, MessageCircle, Send, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Button } from "@/shared-ui/components/Button";

interface FloatingWhatsAppProps {
  readonly phoneNumber: string;
  readonly greeting?: string | null;
}

interface ApiResponseBody {
  readonly success?: boolean;
  readonly message?: string;
  readonly error?: {
    readonly message?: string;
  };
}

export function FloatingWhatsApp({
  phoneNumber,
  greeting,
}: FloatingWhatsAppProps) {
  const digits = phoneNumber.replace(/[^0-9]/g, "");
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    readonly type: "success" | "error";
    readonly text: string;
  } | null>(null);

  if (!digits) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          message: message.trim(),
        }),
      });

      const payload = (await response
        .json()
        .catch(() => null)) as ApiResponseBody | null;

      if (!response.ok || !payload?.success) {
        setFeedback({
          type: "error",
          text:
            payload?.error?.message ??
            `Gagal mengirim pesan (HTTP ${response.status}). Silakan coba beberapa saat lagi.`,
        });
        return;
      }

      setFeedback({
        type: "success",
        text:
          payload.message ??
          "Pesan berhasil dikirim ke WhatsApp Sekretariat LTMNU.",
      });
      setName("");
      setPhone("");
      setMessage("");
    } catch {
      setFeedback({
        type: "error",
        text: "Koneksi bermasalah. Silakan coba beberapa saat lagi.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed right-5 bottom-5 z-40 flex flex-col items-end gap-3">
      {isOpen ? (
        <section
          aria-label="Kotak pesan WhatsApp Sekretariat LTMNU"
          className="w-[calc(100vw-2.5rem)] max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        >
          <header className="flex items-center justify-between bg-emerald-800 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
                <MessageCircle size={16} aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold">WhatsApp Sekretariat</p>
                <p className="text-[11px] text-emerald-100">
                  LTMNU Kota Tangerang
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup kotak pesan WhatsApp"
              className="rounded-lg p-1 text-emerald-100 transition hover:bg-white/15 hover:text-white"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </header>

          <div className="space-y-3 p-4">
            <p className="rounded-xl rounded-tl-xs border border-emerald-100 bg-emerald-50/70 px-3 py-2 text-xs leading-relaxed text-emerald-950">
              {greeting?.trim() ||
                "Assalamu'alaikum, silakan tulis pesan Anda. Tim Sekretariat LTMNU akan segera merespons."}
            </p>

            {feedback?.type === "success" ? (
              <output className="block space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                <div className="flex items-start gap-2">
                  <CheckCircle2
                    size={16}
                    className="mt-0.5 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <p className="leading-relaxed">{feedback.text}</p>
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    color="primary"
                    onClick={() => setFeedback(null)}
                  >
                    Kirim Lagi
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="filled"
                    color="primary"
                    onClick={() => setIsOpen(false)}
                  >
                    Selesai
                  </Button>
                </div>
              </output>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-2.5">
                <div>
                  <label
                    htmlFor="wa-chat-name"
                    className="mb-1 block text-[11px] font-semibold text-slate-700"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="wa-chat-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Contoh: Ahmad Fauzi"
                    disabled={isSubmitting}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="wa-chat-phone"
                    className="mb-1 block text-[11px] font-semibold text-slate-700"
                  >
                    Nomor WhatsApp Anda
                  </label>
                  <input
                    id="wa-chat-phone"
                    type="tel"
                    required
                    minLength={8}
                    maxLength={25}
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="0812xxxxxxxx"
                    disabled={isSubmitting}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="wa-chat-message"
                    className="mb-1 block text-[11px] font-semibold text-slate-700"
                  >
                    Pesan
                  </label>
                  <textarea
                    id="wa-chat-message"
                    rows={3}
                    required
                    minLength={5}
                    maxLength={1500}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Tulis pertanyaan atau keperluan Anda..."
                    disabled={isSubmitting}
                    className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50"
                  />
                </div>

                {feedback?.type === "error" ? (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                  >
                    {feedback.text}
                  </p>
                ) : null}

                <Button
                  type="submit"
                  variant="filled"
                  color="primary"
                  size="sm"
                  fullWidth
                  loading={isSubmitting}
                  leftIcon={Send}
                >
                  {isSubmitting ? "Mengirim..." : "Kirim Pesan"}
                </Button>
              </form>
            )}
          </div>
        </section>
      ) : null}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="Hubungi Sekretariat LTMNU melalui WhatsApp"
        className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-3 text-xs font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
      >
        {isOpen ? (
          <X size={18} aria-hidden="true" />
        ) : (
          <MessageCircle size={18} aria-hidden="true" />
        )}
        <span className="hidden sm:inline">
          {isOpen ? "Tutup Chat" : "WhatsApp Sekretariat"}
        </span>
      </button>
    </div>
  );
}
