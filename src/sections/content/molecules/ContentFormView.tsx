"use client";

import { type SubmitEvent, useState } from "react";
import type { CreateContentRequestDTO } from "@/modules/cms/domain/dto/ContentRequestDTO";
import type { ContentResponseDTO } from "@/modules/cms/domain/dto/ContentResponseDTO";
import type {
  ContentLocale,
  ContentStatus,
} from "@/modules/cms/domain/types/ContentFilter";
import { plainTextToTiptapJson } from "@/modules/organization/domain/value-objects/orgRichText";
import { Button } from "@/shared-ui/components/Button";
import { RichTextEditor } from "@/shared-ui/components/RichTextEditor";
import SelectField from "@/shared-ui/components/SelectField";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

const LOCALE_OPTIONS = [
  { value: "id", label: "Indonesia (ID)" },
  { value: "en", label: "English (EN)" },
] as const;

const STATUS_OPTIONS = [
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
  { value: "SCHEDULED", label: "Scheduled" },
] as const;

interface ContentFormViewProps {
  readonly initialData?: ContentResponseDTO;
  readonly isSubmitting: boolean;
  readonly onSubmit: (payload: CreateContentRequestDTO) => Promise<void>;
  readonly onCancel?: () => void;
}

export function ContentFormView({
  initialData,
  isSubmitting,
  onSubmit,
  onCancel,
}: ContentFormViewProps) {
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [code, setCode] = useState(initialData?.code ?? "");
  const [locale, setLocale] = useState<ContentLocale>(
    initialData?.locale ?? "id",
  );
  const [status, setStatus] = useState<ContentStatus>(
    initialData?.status ?? "DRAFT",
  );
  const [seoTitle, setSeoTitle] = useState(initialData?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(
    initialData?.seoDescription ?? "",
  );
  const initialBodyJson = initialData?.body
    ? plainTextToTiptapJson(initialData.body)
    : "";
  const draftKey = `ltmnu-cms-content-${initialData?.id ?? "new"}`;

  const [body, setBody] = useState(initialBodyJson);
  const [editorKey, setEditorKey] = useState(0);

  function clearDraft() {
    try {
      window.localStorage.removeItem(draftKey);
    } catch {
      // Ignore storage errors
    }
  }

  function resetForm() {
    setTitle("");
    setCode("");
    setLocale("id");
    setStatus("DRAFT");
    setSeoTitle("");
    setSeoDescription("");
    setBody("");
    clearDraft();
    setEditorKey((prev) => prev + 1);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({
      title,
      code: code || title,
      locale,
      status,
      seoTitle: seoTitle.trim() || null,
      seoDescription: seoDescription.trim() || null,
      body: body.trim() || null,
    });
    clearDraft();
    if (!initialData) {
      resetForm();
    }
  }

  function handleCancel() {
    resetForm();
    onCancel?.();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-2"
    >
      <TextField
        id="content-title"
        label="Judul Konten Halaman"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <TextField
        id="content-code"
        label="Kode / Slug Halaman"
        placeholder="beranda-ltmnu"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        required
      />
      <SelectField
        id="content-locale"
        label="Bahasa"
        options={LOCALE_OPTIONS}
        value={locale}
        onChange={(e) => setLocale(e.target.value as ContentLocale)}
      />
      <SelectField
        id="content-status"
        label="Status Tayang"
        options={STATUS_OPTIONS}
        value={status}
        onChange={(e) => setStatus(e.target.value as ContentStatus)}
      />
      <TextField
        id="content-seo-title"
        label="SEO Title"
        value={seoTitle}
        onChange={(e) => setSeoTitle(e.target.value)}
      />
      <div className="md:col-span-2">
        <TextAreaField
          id="content-seo-desc"
          label="SEO Meta Description"
          rows={2}
          value={seoDescription}
          onChange={(e) => setSeoDescription(e.target.value)}
        />
      </div>
      <div className="space-y-1.5 md:col-span-2">
        <p className="text-xs font-semibold text-slate-700">
          Isi Konten Halaman
        </p>
        <RichTextEditor
          key={`${draftKey}-${editorKey}`}
          draftKey={draftKey}
          initialJson={initialBodyJson || undefined}
          mediaFolder="pages"
          placeholder="Tulis isi utama halaman statis atau keterangan section dinamis di sini..."
          minHeightClass="min-h-64"
          onChangeJson={setBody}
        />
        <p className="text-xs text-slate-500">
          Konten disimpan sebagai Tiptap JSON dan otomatis disanitasi (tautan
          aman) sebelum dirender pada halaman publik.
        </p>
      </div>
      <div className="md:col-span-2 flex justify-end gap-2 pt-2">
        {onCancel ? (
          <Button type="button" variant="outline" onClick={handleCancel}>
            Batal
          </Button>
        ) : null}
        <Button type="submit" isLoading={isSubmitting}>
          {initialData ? "Perbarui Konten" : "Simpan Konten"}
        </Button>
      </div>
    </form>
  );
}
