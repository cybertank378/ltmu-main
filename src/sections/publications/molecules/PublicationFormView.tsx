"use client";

import { type SubmitEvent, useState } from "react";
import type {
  CreatePublicationInput,
  PublicationStatus,
} from "@/modules/publications/domain/dto/PublicationDTO";
import { Button } from "@/shared-ui/components/Button";
import SelectField, {
  type SelectOption,
} from "@/shared-ui/components/SelectField";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

const STATUS_OPTIONS: readonly SelectOption[] = [
  { value: "DRAFT", label: "Draf" },
  { value: "REVIEW", label: "Tinjauan" },
  { value: "PUBLISHED", label: "Terbit" },
];

interface PublicationFormViewProps {
  readonly initialValues?: Partial<CreatePublicationInput>;
  readonly submitLabel: string;
  readonly onSubmit: (input: CreatePublicationInput) => Promise<void>;
  readonly authorUserId: string;
}

export function PublicationFormView({
  initialValues,
  submitLabel,
  onSubmit,
  authorUserId,
}: PublicationFormViewProps) {
  const [title, setTitle] = useState(initialValues?.title ?? "");
  const [category, setCategory] = useState(initialValues?.category ?? "Berita");
  const [excerpt, setExcerpt] = useState(initialValues?.excerpt ?? "");
  const [content, setContent] = useState(initialValues?.content ?? "");
  const [status, setStatus] = useState<PublicationStatus>(
    initialValues?.status ?? "DRAFT",
  );
  const [submitting, setSubmitting] = useState(false);

  async function handleFormSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({
        title,
        category,
        excerpt,
        content,
        status,
        authorUserId,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-6"
    >
      <TextField
        id="pub-title"
        label="Judul Publikasi"
        type="text"
        required
        minLength={5}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          id="pub-category"
          label="Kategori"
          type="text"
          required
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
        <SelectField
          id="pub-status"
          label="Status Workflow"
          value={status}
          options={STATUS_OPTIONS}
          onChange={(e) => setStatus(e.target.value as PublicationStatus)}
        />
      </div>

      <TextAreaField
        id="pub-excerpt"
        label="Ringkasan"
        rows={2}
        required
        minLengthValue={10}
        value={excerpt}
        onChange={(e) => setExcerpt(e.target.value)}
      />

      <TextAreaField
        id="pub-content"
        label="Isi Publikasi"
        rows={6}
        required
        minLengthValue={20}
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />

      <div className="flex justify-end">
        <Button type="submit" isLoading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
