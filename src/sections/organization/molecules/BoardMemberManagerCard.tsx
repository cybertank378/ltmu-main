"use client";

import {
  Camera,
  CheckCircle2,
  Plus,
  RotateCcw,
  Save,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { type ChangeEvent, useActionState, useRef, useState } from "react";
import {
  type CmsActionState,
  upsertBoardMemberAction,
} from "@/modules/cms/presentation/actions/CmsCoreActions";
import type { BoardMemberRecord } from "@/modules/organization/domain/interfaces/BoardMemberInterfaces";
import { BoardMemberAdminCard } from "@/sections/organization/atoms/BoardMemberAdminCard";
import { Button } from "@/shared-ui/components/Button";
import SelectField from "@/shared-ui/components/SelectField";
import TextField from "@/shared-ui/components/TextField";

const INITIAL_STATE: CmsActionState = { ok: false, message: null };

const STATUS_OPTIONS = [
  { value: "true", label: "Tampilkan" },
  { value: "false", label: "Sembunyikan" },
] as const;

interface MemberDraft {
  readonly id: string;
  readonly name: string;
  readonly position: string;
  readonly division: string;
  readonly photoUrl: string;
  readonly sortOrder: string;
  readonly isActive: string;
}

const EMPTY_MEMBER: MemberDraft = {
  id: "",
  name: "",
  position: "",
  division: "",
  photoUrl: "",
  sortOrder: "0",
  isActive: "true",
};

interface BoardMemberManagerCardProps {
  readonly boardMembers: readonly BoardMemberRecord[];
}

export function BoardMemberManagerCard({
  boardMembers,
}: BoardMemberManagerCardProps) {
  const formRef = useRef<HTMLElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [draft, setDraft] = useState<MemberDraft>(EMPTY_MEMBER);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoUploaded, setPhotoUploaded] = useState(false);
  const [memberState, memberAction, isSavingMember] = useActionState(
    upsertBoardMemberAction,
    INITIAL_STATE,
  );

  const isEditing = draft.id.length > 0;

  function handleSelectEdit(member: BoardMemberRecord) {
    setDraft({
      id: member.id,
      name: member.name,
      position: member.position,
      division: member.division,
      photoUrl: member.photoUrl ?? "",
      sortOrder: String(member.sortOrder),
      isActive: member.isActive ? "true" : "false",
    });
    setPhotoError(null);
    setPhotoUploaded(false);
    formRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function handleReset() {
    setDraft(EMPTY_MEMBER);
    setPhotoError(null);
    setPhotoUploaded(false);
  }

  async function handlePhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setPhotoError(null);
    setPhotoUploaded(false);
    setIsUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "board");

      const response = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const body = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !body.url) {
        setPhotoError(
          body.error ?? "Gagal mengunggah foto. Pastikan format JPG atau PNG.",
        );
        return;
      }
      setDraft((prev) => ({ ...prev, photoUrl: body.url ?? "" }));
      setPhotoUploaded(true);
    } catch {
      setPhotoError(
        "Koneksi terputus saat mengunggah foto. Silakan coba lagi.",
      );
    } finally {
      setIsUploadingPhoto(false);
      if (photoInputRef.current) {
        photoInputRef.current.value = "";
      }
    }
  }

  return (
    <section
      ref={formRef}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ltmnu-200 bg-ltmnu-50 text-ltmnu-800">
            <Users size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-serif text-lg font-bold text-slate-950">
              {isEditing ? "Edit Data Pengurus" : "Struktur Kepengurusan LTMNU"}
            </h2>
            <p className="text-xs text-slate-500">
              Kelola daftar pengurus inti dan bidang/divisi (
              {boardMembers.length} pengurus terdaftar).
            </p>
          </div>
        </div>

        {isEditing ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            leftIcon={RotateCcw}
            onClick={handleReset}
          >
            Batal Edit
          </Button>
        ) : null}
      </div>

      <form action={memberAction} className="mt-5 space-y-4">
        <input type="hidden" name="id" value={draft.id} />
        <input type="hidden" name="photoUrl" value={draft.photoUrl} />

        {/* Foto Pengurus (Ramah Non-Teknis) */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs font-semibold text-slate-800">
            Foto Pengurus{" "}
            <span className="font-normal text-slate-500">(Opsional)</span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            {draft.photoUrl ? (
              // biome-ignore lint/performance/noImgElement: Dynamic uploaded board member photo preview
              <img
                src={draft.photoUrl}
                alt={draft.name || "Pratinjau Foto Pengurus"}
                className="h-16 w-16 shrink-0 rounded-full border-2 border-white object-cover shadow-xs"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-dashed border-slate-300 bg-white text-slate-400">
                <UserRound size={24} aria-hidden="true" />
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-xs text-slate-500">
                Unggah foto profil pengurus dari komputer atau HP Anda (format
                JPG/PNG, maksimal 5 MB).
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                  aria-label="Pilih foto pengurus"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  leftIcon={Camera}
                  isLoading={isUploadingPhoto}
                  onClick={() => photoInputRef.current?.click()}
                >
                  {isUploadingPhoto
                    ? "Mengunggah Foto..."
                    : draft.photoUrl
                      ? "Ganti Foto"
                      : "Pilih Foto"}
                </Button>
                {draft.photoUrl ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    leftIcon={X}
                    onClick={() => {
                      setDraft((prev) => ({ ...prev, photoUrl: "" }));
                      setPhotoUploaded(false);
                    }}
                    className="text-rose-700 hover:bg-rose-50"
                  >
                    Hapus Foto
                  </Button>
                ) : null}
              </div>
            </div>
          </div>

          {photoUploaded ? (
            <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 size={14} aria-hidden="true" />
              <span>Foto berhasil diunggah dan siap disimpan.</span>
            </p>
          ) : null}

          {photoError ? (
            <p className="mt-2.5 text-xs font-medium text-red-600">
              {photoError}
            </p>
          ) : null}
        </div>

        {/* Nama & Jabatan */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            id="member-name"
            name="name"
            label="Nama Lengkap"
            placeholder="KH. / H. Nama Pengurus"
            value={draft.name}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, name: event.target.value }))
            }
            required
          />
          <TextField
            id="member-position"
            name="position"
            label="Jabatan"
            placeholder="Ketua / Sekretaris / Bendahara"
            value={draft.position}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, position: event.target.value }))
            }
            required
          />
        </div>

        {/* Divisi, Urutan & Status */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-6">
            <TextField
              id="member-division"
              name="division"
              label="Bidang / Divisi"
              placeholder="Pengurus Harian / Idarah / Imarah"
              value={draft.division}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, division: event.target.value }))
              }
              required
            />
          </div>
          <div className="sm:col-span-3">
            <TextField
              id="member-sort"
              name="sortOrder"
              type="number"
              label="Urutan"
              value={draft.sortOrder}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, sortOrder: event.target.value }))
              }
            />
          </div>
          <div className="sm:col-span-3">
            <SelectField
              id="member-active"
              name="isActive"
              label="Status"
              value={draft.isActive}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, isActive: event.target.value }))
              }
              options={STATUS_OPTIONS}
            />
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div>
            {memberState.message ? (
              <output
                className={`inline-block rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  memberState.ok
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {memberState.message}
              </output>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            {isEditing ? (
              <Button type="button" variant="outline" onClick={handleReset}>
                Reset
              </Button>
            ) : null}
            <Button
              type="submit"
              leftIcon={isEditing ? Save : Plus}
              isLoading={isSavingMember}
            >
              {isEditing ? "Simpan Perubahan" : "Tambah Pengurus"}
            </Button>
          </div>
        </div>
      </form>

      {/* Daftar Pengurus Grid */}
      <div className="mt-6 border-t border-slate-100 pt-5">
        {boardMembers.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-sm text-slate-500">
            Belum ada data pengurus. Tambahkan pengurus pertama melalui formulir
            di atas.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {boardMembers.map((member) => (
              <BoardMemberAdminCard
                key={member.id}
                member={member}
                isEditing={draft.id === member.id}
                onEdit={handleSelectEdit}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
