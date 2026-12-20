"use client";

import { Eye, EyeOff, ImagePlus, Save, Trash2 } from "lucide-react";
import Image from "next/image";
import type { TakmirDigitalSectionRecord } from "@/modules/settings/domain/interfaces/TakmirDigitalSectionInterfaces";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";
import { UploadButton } from "@/shared-ui/components/UploadButton";

const PUBLISH_OPTIONS = [
  { value: "true", label: "Dipublikasikan — Tampilkan di Serambi" },
  { value: "false", label: "Draft — Sembunyikan dari Serambi" },
] as const;

interface TakmirDigitalFormViewProps {
  readonly section: TakmirDigitalSectionRecord | null;
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly isPublished: string;
  readonly uploadFeedback: {
    readonly ok: boolean;
    readonly text: string;
  } | null;
  readonly isPending: boolean;
  readonly stateMessage: string | null;
  readonly stateOk: boolean;
  readonly formAction: (formData: FormData) => void;
  readonly onChangeImageUrl: (url: string) => void;
  readonly onChangeImageAlt: (alt: string) => void;
  readonly onChangePublished: (value: string) => void;
  readonly onClearUploadFeedback: () => void;
  readonly onUploadFile: (
    file: File,
    onProgress: (percent: number) => void,
  ) => Promise<void>;
}

export function TakmirDigitalFormView({
  section,
  imageUrl,
  imageAlt,
  isPublished,
  uploadFeedback,
  isPending,
  stateMessage,
  stateOk,
  formAction,
  onChangeImageUrl,
  onChangeImageAlt,
  onChangePublished,
  onClearUploadFeedback,
  onUploadFile,
}: TakmirDigitalFormViewProps) {
  const publishedBool = isPublished === "true";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="font-serif text-lg font-bold text-slate-950">
            Pengaturan Konten TakmirDigital
          </h2>
          <p className="text-xs text-slate-500">
            Atur teks informasi, tombol ajakan, ilustrasi (tampil di sisi kiri
            Serambi), serta status publikasi section ini.
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            publishedBool
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-slate-100 text-slate-600 border border-slate-200"
          }`}
        >
          {publishedBool ? (
            <Eye size={13} aria-hidden="true" />
          ) : (
            <EyeOff size={13} aria-hidden="true" />
          )}
          {publishedBool ? "Tayang di Serambi" : "Draft (Tersembunyi)"}
        </span>
      </div>

      <form action={formAction} className="mt-5 space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextField
            id="td-title"
            name="title"
            label="Judul Section"
            defaultValue={section?.title ?? "TakmirDigital"}
            required
          />
          <SelectField
            id="td-published"
            name="isPublished"
            label="Status Publikasi"
            options={[...PUBLISH_OPTIONS]}
            value={isPublished}
            onChange={(e) => onChangePublished(e.target.value)}
          />
        </div>

        <TextField
          id="td-tagline"
          name="tagline"
          label="Subjudul / Tagline"
          defaultValue={
            section?.tagline ??
            "Satu Platform, Terintegrasi untuk Kemajuan Masjid."
          }
          required
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Kolom kiri: Upload Ilustrasi */}
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Ilustrasi TakmirDigital (Sisi Kiri)
                </p>
                <p className="text-[11px] text-slate-500">
                  JPG, PNG, atau WebP (maks. 5 MB). Otomatis dikonversi ke WebP.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <UploadButton
                  accept="image/jpeg,image/png,image/webp"
                  hasImage={Boolean(imageUrl)}
                  label={imageUrl ? "Ganti" : "Upload"}
                  onUpload={onUploadFile}
                />
                {imageUrl ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    leftIcon={Trash2}
                    onClick={() => {
                      onChangeImageUrl("");
                      onChangeImageAlt("");
                      onClearUploadFeedback();
                    }}
                  >
                    Hapus
                  </Button>
                ) : null}
              </div>
            </div>

            <input type="hidden" name="imageUrl" value={imageUrl} />

            <div className="relative h-44 w-full overflow-hidden rounded-lg border border-slate-200 bg-white">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={imageAlt || "Preview ilustrasi TakmirDigital"}
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className="object-contain p-2"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center text-slate-400">
                  <ImagePlus size={24} aria-hidden="true" />
                  <span className="mt-1 text-xs">
                    Belum ada ilustrasi (ikon default ditampilkan)
                  </span>
                </div>
              )}
            </div>

            <TextField
              id="td-image-alt"
              name="imageAlt"
              label="Deskripsi Gambar (Opsional)"
              placeholder="Contoh: Ilustrasi dashboard platform TakmirDigital"
              value={imageAlt}
              onChange={(e) => onChangeImageAlt(e.target.value)}
            />

            {uploadFeedback ? (
              <output
                className={`block rounded-md px-2.5 py-1.5 text-[11px] font-medium ${
                  uploadFeedback.ok
                    ? "bg-emerald-50 text-emerald-900"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {uploadFeedback.text}
              </output>
            ) : null}
          </div>

          {/* Kolom kanan: Deskripsi & Badge */}
          <div className="space-y-4">
            <TextAreaField
              id="td-description"
              name="description"
              label="Deskripsi Utama"
              rows={5}
              defaultValue={
                section?.description ??
                "Sudah saatnya pengelolaan masjid didukung oleh sistem informasi yang tertib, akurat, dan terintegrasi. TakmirDigital hadir sebagai ikhtiar transformasi digital untuk membantu pendataan, pemetaan, administrasi, pengelolaan program, hingga monitoring pengembangan masjid. Bukan sekadar mendata masjid, tetapi menjadikan data sebagai dasar pembinaan, pengambilan keputusan, dan pemberdayaan umat."
              }
              required
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                id="td-badge-title"
                name="badgeTitle"
                label="Label Badge Utama"
                defaultValue={section?.badgeTitle ?? "TakmirDigital"}
                required
              />
              <TextField
                id="td-badge-subtitle"
                name="badgeSubtitle"
                label="Label Keterangan"
                defaultValue={
                  section?.badgeSubtitle ?? "Platform Digital Pendataan Masjid"
                }
                required
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
          <TextField
            id="td-cta-label"
            name="ctaLabel"
            label="Teks Tombol Utama"
            defaultValue={section?.ctaLabel ?? "ISI DATA MASJID"}
            required
          />
          <TextField
            id="td-cta-href"
            name="ctaHref"
            label="Link Tujuan Tombol"
            placeholder="https://takmirdigital.ltmnukotatangerang.com"
            defaultValue={
              section?.ctaHref ?? "https://takmirdigital.ltmnukotatangerang.com"
            }
            required
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div>
            {stateMessage ? (
              <output
                className={`inline-block rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  stateOk
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {stateMessage}
              </output>
            ) : null}
          </div>
          <Button type="submit" leftIcon={Save} isLoading={isPending}>
            Simpan TakmirDigital
          </Button>
        </div>
      </form>
    </section>
  );
}
