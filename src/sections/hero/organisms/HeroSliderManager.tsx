"use client";

import { Images, Plus, RotateCcw, Save } from "lucide-react";
import { useActionState, useRef, useState } from "react";
import {
  type CmsActionState,
  upsertHeroSlideAction,
} from "@/modules/cms/presentation/actions/CmsCoreActions";
import type { HeroSlideRecord } from "@/modules/hero/domain/interfaces/HeroSlideInterfaces";
import { HeroImageUploadField } from "@/sections/hero/atoms/HeroImageUploadField";
import { HeroSlideCard } from "@/sections/hero/molecules/HeroSlideCard";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";
import TextField from "@/shared-ui/components/TextField";

const INITIAL_STATE: CmsActionState = { ok: false, message: null };

const STATUS_OPTIONS = [
  { value: "true", label: "Tampilkan di Website" },
  { value: "false", label: "Simpan sebagai Draft" },
] as const;

interface HeroSliderManagerProps {
  readonly slides: readonly HeroSlideRecord[];
}

interface HeroFormDraft {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly ctaLabel: string;
  readonly ctaHref: string;
  readonly sortOrder: string;
  readonly isActive: string;
}

const EMPTY_DRAFT: HeroFormDraft = {
  id: "",
  title: "",
  subtitle: "",
  imageUrl: "",
  imageAlt: "",
  ctaLabel: "",
  ctaHref: "",
  sortOrder: "0",
  isActive: "true",
};

export function HeroSliderManager({ slides }: HeroSliderManagerProps) {
  const formSectionRef = useRef<HTMLElement | null>(null);
  const [draft, setDraft] = useState<HeroFormDraft>(EMPTY_DRAFT);
  const [state, formAction, isPending] = useActionState(
    upsertHeroSlideAction,
    INITIAL_STATE,
  );

  const isEditing = draft.id.length > 0;
  const activeCount = slides.filter((s) => s.isActive).length;

  function handleSelectEdit(slide: HeroSlideRecord) {
    setDraft({
      id: slide.id,
      title: slide.title,
      subtitle: slide.subtitle,
      imageUrl: slide.imageUrl,
      imageAlt: slide.imageAlt,
      ctaLabel: slide.ctaLabel ?? "",
      ctaHref: slide.ctaHref ?? "",
      sortOrder: String(slide.sortOrder),
      isActive: slide.isActive ? "true" : "false",
    });
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function handleResetDraft() {
    setDraft(EMPTY_DRAFT);
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
      {/* Left: Compact Form (5 cols) */}
      <section
        ref={formSectionRef}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:sticky xl:top-6 xl:col-span-5"
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
          <div>
            <h2 className="font-serif text-base font-bold text-slate-950">
              {isEditing ? "Edit Banner" : "Tambah Banner Baru"}
            </h2>
            <p className="text-xs text-slate-500">
              Isi gambar, judul, dan tombol opsional untuk halaman depan.
            </p>
          </div>
          {isEditing ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              leftIcon={RotateCcw}
              onClick={handleResetDraft}
            >
              Batal
            </Button>
          ) : null}
        </div>

        <form action={formAction} className="mt-4 space-y-3.5">
          <input type="hidden" name="id" value={draft.id} />

          <HeroImageUploadField
            imageUrl={draft.imageUrl}
            imageAlt={draft.imageAlt}
            onChangeImageUrl={(url) =>
              setDraft((prev) => ({ ...prev, imageUrl: url }))
            }
            onSuggestImageAlt={(alt) =>
              setDraft((prev) => ({ ...prev, imageAlt: alt }))
            }
          />

          <TextField
            id="hero-title"
            name="title"
            label="Judul Utama"
            placeholder="Contoh: Memakmurkan Masjid di 13 Kecamatan"
            value={draft.title}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, title: event.target.value }))
            }
            required
          />

          <TextField
            id="hero-subtitle"
            name="subtitle"
            label="Deskripsi Singkat"
            placeholder="Contoh: Sinergi takmir masjid, transparansi kas, dan gerakan umat."
            value={draft.subtitle}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, subtitle: event.target.value }))
            }
            required
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextField
              id="hero-cta-label"
              name="ctaLabel"
              label="Tulisan Tombol (Opsional)"
              placeholder="Contoh: Lihat Program"
              value={draft.ctaLabel}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, ctaLabel: event.target.value }))
              }
            />
            <TextField
              id="hero-cta-href"
              name="ctaHref"
              label="Tujuan Halaman (Opsional)"
              placeholder="Contoh: /program/kegiatan"
              value={draft.ctaHref}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, ctaHref: event.target.value }))
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <TextField
              id="hero-sort"
              name="sortOrder"
              type="number"
              label="Urutan"
              value={draft.sortOrder}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, sortOrder: event.target.value }))
              }
            />
            <SelectField
              id="hero-active"
              name="isActive"
              label="Status"
              value={draft.isActive}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, isActive: event.target.value }))
              }
              options={STATUS_OPTIONS}
            />
          </div>

          {state.message ? (
            <output
              className={`block rounded-lg px-3 py-2 text-xs font-semibold ${
                state.ok
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {state.message}
            </output>
          ) : null}

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3.5">
            {isEditing ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetDraft}
              >
                Reset
              </Button>
            ) : null}
            <Button
              type="submit"
              fullWidth={!isEditing}
              leftIcon={isEditing ? Save : Plus}
              isLoading={isPending}
            >
              {isEditing ? "Simpan Perubahan" : "Simpan Banner"}
            </Button>
          </div>
        </form>
      </section>

      {/* Right: Registered Banners Grid (7 cols) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-ltmnu-200 bg-ltmnu-50 text-ltmnu-800">
              <Images size={17} aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-serif text-base font-bold text-slate-950">
                Daftar Banner ({slides.length})
              </h2>
              <p className="text-xs text-slate-500">
                {activeCount} banner sedang tampil di halaman depan website.
              </p>
            </div>
          </div>
        </div>

        {slides.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-10 text-center">
            <p className="text-sm font-semibold text-slate-800">
              Belum ada banner terdaftar
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Tambahkan minimal 3 banner melalui formulir di samping agar
              tampilan halaman depan lebih menarik.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {slides.map((slide) => (
              <HeroSlideCard
                key={slide.id}
                slide={slide}
                isEditing={draft.id === slide.id}
                onEdit={handleSelectEdit}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
