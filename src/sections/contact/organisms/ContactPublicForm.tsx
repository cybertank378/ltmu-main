"use client";

import { ChevronDown, Send } from "lucide-react";
import { useActionState, useState } from "react";
import { KOTA_TANGERANG_DISTRICTS } from "@/core/constants/tangerang-districts";
import {
  type ContactActionState,
  submitContactAction,
} from "@/modules/contact/presentation/actions/ContactActions";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

const INITIAL_STATE: ContactActionState = { ok: false, message: null };

const CATEGORY_OPTIONS = [
  { value: "GENERAL", label: "Pertanyaan Umum" },
  { value: "TAKMIR_REGISTRATION", label: "Pendaftaran Takmir Masjid" },
  { value: "PARTNERSHIP", label: "Kemitraan & Kolaborasi Program" },
] as const;

const DISTRICT_OPTIONS = KOTA_TANGERANG_DISTRICTS.map((d) => ({
  value: d,
  label: `Kec. ${d}`,
}));

const FAQ_ITEMS = [
  {
    q: "Bagaimana cara mendaftarkan masjid atau mushola ke direktori PC LTMNU Kota Tangerang?",
    a: "Pilih kategori 'Pendaftaran Takmir Masjid' pada formulir di samping, lengkapi nama masjid, kecamatan, dan kontak pengurus. Tim Sekretariat akan menghubungi Anda untuk verifikasi.",
  },
  {
    q: "Apakah laporan donasi crowdfunding dapat dipantau secara transparan?",
    a: "Ya. Setiap donasi yang diverifikasi Bendahara LTMNU otomatis tercatat pada halaman Transparansi Keuangan Masjid (/program/keuangan) lengkap dengan mutasi saldo.",
  },
  {
    q: "Bagaimana cara mendapatkan materi Khutbah Jumat resmi dari LTMNU?",
    a: "Seluruh naskah Khutbah Jumat dapat diakses gratis di halaman Publikasi (/publikasi) pada tab Khutbah Jumat.",
  },
] as const;

export function ContactPublicForm() {
  const [category, setCategory] = useState("GENERAL");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [state, formAction, isPending] = useActionState(
    submitContactAction,
    INITIAL_STATE,
  );

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="font-serif text-xl font-bold text-slate-950">
          Formulir Kontak &amp; Pendaftaran Takmir
        </h2>
        <form
          action={formAction}
          className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          {/* Honeypot field tersembunyi untuk anti-spam */}
          <div className="hidden" aria-hidden="true">
            <TextField name="website" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="sm:col-span-2">
            <SelectField
              id="contact-category"
              name="category"
              label="Kategori Pesan"
              options={CATEGORY_OPTIONS}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>

          <TextField
            id="contact-fullname"
            name="fullName"
            label="Nama Lengkap"
            placeholder="Contoh: Ust. Muhammad Ridwan"
            required
          />
          <TextField
            id="contact-email"
            name="email"
            type="email"
            label="Email Aktif"
            placeholder="pengurus@masjid.id"
            required
          />
          <TextField
            id="contact-phone"
            name="phone"
            label="Nomor WhatsApp / Telepon"
            placeholder="0812xxxxxxxx"
          />
          <TextField
            id="contact-subject"
            name="subject"
            label="Subjek Pesan"
            placeholder="Pendaftaran Takmir / Informasi Program"
            required
          />

          {category === "TAKMIR_REGISTRATION" ? (
            <>
              <TextField
                id="contact-mosque"
                name="mosqueName"
                label="Nama Masjid / Mushola"
                placeholder="Masjid Jami Al-Hidayah"
                required
              />
              <SelectField
                id="contact-district"
                name="districtName"
                label="Kecamatan di Kota Tangerang"
                options={DISTRICT_OPTIONS}
                defaultValue="Tangerang"
              />
            </>
          ) : null}

          <div className="sm:col-span-2">
            <TextAreaField
              id="contact-message"
              name="message"
              label="Isi Pesan / Keterangan"
              rows={4}
              required
            />
          </div>

          {state.message ? (
            <output
              className={`sm:col-span-2 block rounded-lg px-3.5 py-2.5 text-xs font-medium ${
                state.ok
                  ? "bg-emerald-50 text-emerald-900"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {state.message}
            </output>
          ) : null}

          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit" leftIcon={Send} isLoading={isPending}>
              {isPending ? "Mengirim Pesan..." : "Kirim Pesan"}
            </Button>
          </div>
        </form>
      </section>

      {/* FAQ Akordeon */}
      <section className="space-y-4">
        <h2 className="font-serif text-xl font-bold text-slate-950">
          Pertanyaan yang Sering Diajukan (FAQ)
        </h2>
        <div className="space-y-2">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div
                key={item.q}
                className="rounded-xl border border-slate-200 bg-white"
              >
                <Button
                  type="button"
                  variant="ghost"
                  fullWidth
                  rightIcon={ChevronDown}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="h-auto justify-between px-5 py-4 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50"
                >
                  <span>{item.q}</span>
                </Button>
                {isOpen ? (
                  <p className="border-t border-slate-100 px-5 py-3.5 text-xs leading-relaxed text-slate-600">
                    {item.a}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
