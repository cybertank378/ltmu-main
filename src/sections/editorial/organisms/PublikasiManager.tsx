"use client";

import { Eye, FileText, ImagePlus, Images, Plus, Trash2 } from "lucide-react";
import { useActionState, useState } from "react";
import type {
  GalleryItemRecord,
  PostRecord,
} from "@/modules/editorial/domain/interfaces/EditorialInterfaces";
import {
  deleteGalleryItemAction,
  deletePostAction,
  type PublicationActionState,
  saveGalleryItemAction,
  savePostAction,
} from "@/modules/editorial/presentation/actions/EditorialActions";
import { SeoSnippetPreview } from "@/sections/editorial/molecules/SeoSnippetPreview";
import { MediaLibraryModal } from "@/sections/media/organisms/MediaLibraryModal";
import { Button } from "@/shared-ui/components/Button";
import { RichTextEditor } from "@/shared-ui/components/RichTextEditor";
import SelectField from "@/shared-ui/components/SelectField";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

const INITIAL_STATE: PublicationActionState = { ok: false, message: null };

const POST_TYPE_OPTIONS = [
  { value: "NEWS", label: "Berita & Artikel (NEWS)" },
  { value: "KHUTBAH", label: "Khutbah Jumat (KHUTBAH)" },
] as const;

interface PublikasiManagerProps {
  readonly posts: readonly PostRecord[];
  readonly galleryItems: readonly GalleryItemRecord[];
  readonly canPublish: boolean;
}

export function PublikasiManager({
  posts,
  galleryItems,
  canPublish,
}: PublikasiManagerProps) {
  const [activeTab, setActiveTab] = useState<"posts" | "gallery">("posts");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [status, setStatus] = useState(canPublish ? "PUBLISHED" : "DRAFT");
  const [bodyJson, setBodyJson] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [coverAlt, setCoverAlt] = useState("");
  const [galleryUrl, setGalleryUrl] = useState("");
  const [galleryAlt, setGalleryAlt] = useState("");
  const [mediaTarget, setMediaTarget] = useState<"cover" | "gallery" | null>(
    null,
  );

  const [postState, postAction, isSavingPost] = useActionState(
    savePostAction,
    INITIAL_STATE,
  );
  const [galleryState, galleryAction, isSavingGallery] = useActionState(
    saveGalleryItemAction,
    INITIAL_STATE,
  );

  const statusOptions = canPublish
    ? ([
        { value: "DRAFT", label: "Draft" },
        { value: "SCHEDULED", label: "Jadwalkan Tayang (SCHEDULED)" },
        { value: "PUBLISHED", label: "Terbitkan Sekarang (PUBLISHED)" },
        { value: "ARCHIVED", label: "Arsipkan (ARCHIVED)" },
      ] as const)
    : ([{ value: "DRAFT", label: "Draft (Review Editor)" }] as const);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant={activeTab === "posts" ? "primary" : "outline"}
          leftIcon={FileText}
          onClick={() => setActiveTab("posts")}
        >
          Berita &amp; Khutbah ({posts.length})
        </Button>
        {canPublish ? (
          <Button
            type="button"
            variant={activeTab === "gallery" ? "primary" : "outline"}
            leftIcon={Images}
            onClick={() => setActiveTab("gallery")}
          >
            Galeri Dokumentasi ({galleryItems.length})
          </Button>
        ) : null}
      </div>

      {activeTab === "posts" ? (
        <div className="space-y-5">
          <form
            action={postAction}
            className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12"
          >
            {/* Kolom Kiri: Area Menulis Utama */}
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-950">
                  Editor Berita / Khutbah Jumat
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Tulis judul, ringkasan, dan konten utama menggunakan Tiptap
                  editor (auto-save lokal).
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <TextField
                  id="post-title"
                  name="title"
                  label="Judul Artikel / Khutbah"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
                <TextField
                  id="post-slug"
                  name="slug"
                  label="Custom Slug (Opsional)"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="otomatis-dari-judul"
                />
              </div>

              <TextAreaField
                id="post-excerpt"
                name="excerpt"
                label="Ringkasan (Excerpt)"
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                required
              />

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-700">
                  Konten Utama (Tiptap Rich Text)
                </p>
                <TextField
                  name="bodyText"
                  type="hidden"
                  value={bodyJson}
                  readOnly
                />
                <RichTextEditor
                  minHeightClass="min-h-60"
                  onChangeJson={setBodyJson}
                />
              </div>
            </section>

            {/* Kolom Kanan: Panel Publikasi, Cover & SEO */}
            <aside className="space-y-4 lg:sticky lg:top-0 lg:col-span-4">
              {/* Status & Simpan */}
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                  Pengaturan Tayang
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  <SelectField
                    id="post-type"
                    name="type"
                    label="Jenis Publikasi"
                    defaultValue="NEWS"
                    options={POST_TYPE_OPTIONS}
                  />
                  <SelectField
                    id="post-status"
                    name="status"
                    label="Workflow Editorial"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    options={statusOptions}
                  />
                </div>

                {status === "SCHEDULED" ? (
                  <TextField
                    id="post-scheduled-at"
                    name="scheduledAt"
                    type="datetime-local"
                    label="Jadwal Tayang Otomatis (WIB)"
                    required
                  />
                ) : null}

                {postState.message ? (
                  <output
                    className={`block rounded-lg border px-3 py-2 text-xs font-medium ${
                      postState.ok
                        ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                        : "border-red-200 bg-red-50 text-red-700"
                    }`}
                  >
                    {postState.message}
                  </output>
                ) : null}

                <Button
                  type="submit"
                  fullWidth
                  leftIcon={Plus}
                  isLoading={isSavingPost}
                >
                  Simpan Publikasi
                </Button>
              </div>

              {/* Gambar Cover */}
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                  Gambar Cover
                </h3>
                <div className="grid grid-cols-[1fr_auto] items-end gap-2">
                  <TextField
                    id="post-cover-url"
                    name="coverImageUrl"
                    label="URL Cover WebP"
                    placeholder="https://cdn..."
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    leftIcon={ImagePlus}
                    className="h-[42px] shrink-0"
                    onClick={() => setMediaTarget("cover")}
                  >
                    Media
                  </Button>
                </div>
                <TextField
                  id="post-cover-alt"
                  name="coverImageAlt"
                  label="Alt Text Cover"
                  value={coverAlt}
                  onChange={(e) => setCoverAlt(e.target.value)}
                  placeholder="Deskripsi singkat gambar"
                />
              </div>

              {/* Panel SEO */}
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                  Optimasi SEO
                </h3>
                <TextField
                  id="post-meta-title"
                  name="metaTitle"
                  label="SEO Meta Title (≤ 60 karakter)"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                />
                <TextField
                  id="post-meta-desc"
                  name="metaDescription"
                  label="SEO Meta Description (120–160 karakter)"
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                />
                <SeoSnippetPreview
                  title={metaTitle || title}
                  slug={
                    slug ||
                    title
                      .toLowerCase()
                      .replace(/[^a-z0-9\s-]/g, "")
                      .replace(/\s+/g, "-")
                  }
                  description={metaDescription || excerpt}
                />
              </div>
            </aside>
          </form>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {posts.map((post) => (
              <article
                key={post.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800">
                      {post.type} • {post.status}
                    </span>
                    <span className="font-mono text-slate-400">
                      /{post.slug}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-950">
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-600">{post.excerpt}</p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <a
                    href={`/api/draft/enable?slug=${encodeURIComponent(post.slug)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                  >
                    <Eye size={14} aria-hidden="true" />
                    <span>Pratinjau Draft Mode</span>
                  </a>

                  {canPublish ? (
                    <form action={deletePostAction}>
                      <TextField
                        name="id"
                        type="hidden"
                        defaultValue={post.id}
                      />
                      <Button
                        type="submit"
                        size="sm"
                        variant="outline"
                        leftIcon={Trash2}
                      >
                        Hapus
                      </Button>
                    </form>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-950">
              Tambah Foto Galeri Dokumentasi
            </h2>
            <form
              action={galleryAction}
              className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
            >
              <TextField
                id="gal-title"
                name="title"
                label="Judul Foto"
                required
              />
              <TextField
                id="gal-cat"
                name="category"
                label="Kategori Kegiatan"
                placeholder="Pelatihan Takmir / Bakti Sosial / Halaqah"
                required
              />
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <TextField
                    id="gal-url"
                    name="imageUrl"
                    label="URL Gambar WebP"
                    value={galleryUrl}
                    onChange={(e) => setGalleryUrl(e.target.value)}
                    required
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  leftIcon={ImagePlus}
                  onClick={() => setMediaTarget("gallery")}
                >
                  Media
                </Button>
              </div>
              <TextField
                id="gal-alt"
                name="imageAlt"
                label="Alt Text Foto"
                value={galleryAlt}
                onChange={(e) => setGalleryAlt(e.target.value)}
                required
              />
              <TextField
                id="gal-date"
                name="eventDate"
                type="date"
                label="Tanggal Kegiatan (Opsional)"
              />
              <TextField
                id="gal-sort"
                name="sortOrder"
                type="number"
                label="Urutan"
                defaultValue="0"
              />
              <div className="md:col-span-2">
                <TextAreaField
                  id="gal-caption"
                  name="caption"
                  label="Keterangan Foto (Opsional)"
                  rows={2}
                />
              </div>
              {galleryState.message ? (
                <output
                  className={`md:col-span-2 block rounded-lg px-3 py-2 text-xs font-medium ${
                    galleryState.ok
                      ? "bg-emerald-50 text-emerald-900"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {galleryState.message}
                </output>
              ) : null}
              <div className="md:col-span-2 flex justify-end">
                <Button
                  type="submit"
                  leftIcon={Plus}
                  isLoading={isSavingGallery}
                >
                  Simpan Foto Galeri
                </Button>
              </div>
            </form>
          </section>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {galleryItems.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                    {item.category}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-slate-950">
                    {item.title}
                  </h3>
                  <p className="mt-1 truncate font-mono text-[11px] text-slate-400">
                    {item.imageUrl}
                  </p>
                </div>
                <form
                  action={deleteGalleryItemAction}
                  className="mt-3 flex justify-end border-t border-slate-100 pt-2"
                >
                  <TextField name="id" type="hidden" defaultValue={item.id} />
                  <Button
                    type="submit"
                    size="sm"
                    variant="outline"
                    leftIcon={Trash2}
                  >
                    Hapus
                  </Button>
                </form>
              </article>
            ))}
          </div>
        </div>
      )}

      {mediaTarget ? (
        <MediaLibraryModal
          folder={mediaTarget === "cover" ? "posts" : "gallery"}
          onClose={() => setMediaTarget(null)}
          onSelect={(asset) => {
            if (mediaTarget === "cover") {
              setCoverUrl(asset.url);
              setCoverAlt(asset.alt);
            } else {
              setGalleryUrl(asset.url);
              setGalleryAlt(asset.alt);
            }
          }}
        />
      ) : null}
    </div>
  );
}
