"use client";

import {
  ArrowLeft,
  ExternalLink,
  FileText,
  ImagePlus,
  Images,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useActionState, useEffect, useState } from "react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/shared-ui/components/Table";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

const INITIAL_STATE: PublicationActionState = { ok: false, message: null };

const POST_TYPE_OPTIONS = [
  { value: "NEWS", label: "Berita & Artikel (NEWS)" },
  { value: "KHUTBAH", label: "Khutbah Jumat (KHUTBAH)" },
] as const;

type PostFilterKey = "ALL" | "NEWS" | "KHUTBAH" | "PUBLISHED" | "DRAFT";

interface PublikasiManagerProps {
  readonly posts: readonly PostRecord[];
  readonly galleryItems: readonly GalleryItemRecord[];
  readonly canPublish: boolean;
}

function formatDateShort(value: Date | string | null): string {
  if (!value) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function getStatusBadgeClass(status: string): string {
  if (status === "PUBLISHED") {
    return "border-emerald-200 bg-emerald-50 text-emerald-800";
  }
  if (status === "SCHEDULED") {
    return "border-amber-200 bg-amber-50 text-amber-800";
  }
  if (status === "ARCHIVED") {
    return "border-slate-300 bg-slate-100 text-slate-600";
  }
  return "border-slate-200 bg-slate-50 text-slate-700";
}

function serializePostContent(contentJson: unknown): string {
  if (!contentJson) return "";
  if (typeof contentJson === "string") return contentJson;
  try {
    return JSON.stringify(contentJson);
  } catch {
    return "";
  }
}

export function PublikasiManager({
  posts,
  galleryItems,
  canPublish,
}: PublikasiManagerProps) {
  const [activeTab, setActiveTab] = useState<"posts" | "gallery">("posts");
  const [postMode, setPostMode] = useState<"list" | "create" | "edit">("list");
  const [galleryMode, setGalleryMode] = useState<"list" | "create">("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [postFilter, setPostFilter] = useState<PostFilterKey>("ALL");
  const [editorSessionKey, setEditorSessionKey] = useState(0);

  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postType, setPostType] = useState<"NEWS" | "KHUTBAH">("NEWS");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [status, setStatus] = useState(canPublish ? "PUBLISHED" : "DRAFT");
  const [initialBodyJson, setInitialBodyJson] = useState("");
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
  const [lastSuccessBanner, setLastSuccessBanner] = useState<string | null>(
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

  useEffect(() => {
    if (postState.ok && postState.message) {
      setLastSuccessBanner(postState.message);
      setPostMode("list");
      setEditingPostId(null);
    }
  }, [postState]);

  useEffect(() => {
    if (galleryState.ok && galleryState.message) {
      setGalleryMode("list");
      setGalleryUrl("");
      setGalleryAlt("");
    }
  }, [galleryState]);

  const statusOptions = canPublish
    ? ([
        { value: "DRAFT", label: "Draft" },
        { value: "SCHEDULED", label: "Jadwalkan Tayang (SCHEDULED)" },
        { value: "PUBLISHED", label: "Terbitkan Sekarang (PUBLISHED)" },
        { value: "ARCHIVED", label: "Arsipkan (ARCHIVED)" },
      ] as const)
    : ([{ value: "DRAFT", label: "Draft (Review Editor)" }] as const);

  const publishedCount = posts.filter((p) => p.status === "PUBLISHED").length;
  const draftCount = posts.filter((p) => p.status === "DRAFT").length;
  const khutbahCount = posts.filter((p) => p.type === "KHUTBAH").length;

  const filteredPosts = posts.filter((post) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      post.title.toLowerCase().includes(q) ||
      post.slug.toLowerCase().includes(q);
    if (!matchesQuery) return false;
    if (postFilter === "NEWS") return post.type === "NEWS";
    if (postFilter === "KHUTBAH") return post.type === "KHUTBAH";
    if (postFilter === "PUBLISHED") return post.status === "PUBLISHED";
    if (postFilter === "DRAFT") return post.status === "DRAFT";
    return true;
  });

  function openCreatePost() {
    setLastSuccessBanner(null);
    setEditingPostId(null);
    setPostType("NEWS");
    setTitle("");
    setSlug("");
    setExcerpt("");
    setStatus(canPublish ? "PUBLISHED" : "DRAFT");
    setInitialBodyJson("");
    setBodyJson("");
    setMetaTitle("");
    setMetaDescription("");
    setCoverUrl("");
    setCoverAlt("");
    setEditorSessionKey((prev) => prev + 1);
    setPostMode("create");
  }

  function openEditPost(post: PostRecord) {
    const serialized = serializePostContent(post.contentJson);
    setLastSuccessBanner(null);
    setEditingPostId(post.id);
    setPostType(post.type);
    setTitle(post.title);
    setSlug(post.slug);
    setExcerpt(post.excerpt);
    setStatus(post.status);
    setInitialBodyJson(serialized);
    setBodyJson(serialized);
    setMetaTitle(post.metaTitle ?? "");
    setMetaDescription(post.metaDescription ?? "");
    setCoverUrl(post.coverImageUrl ?? "");
    setCoverAlt(post.coverImageAlt ?? "");
    setEditorSessionKey((prev) => prev + 1);
    setPostMode("edit");
  }

  const filterChips: ReadonlyArray<{
    readonly key: PostFilterKey;
    readonly label: string;
  }> = [
    { key: "ALL", label: `Semua (${posts.length})` },
    { key: "NEWS", label: `Berita (${posts.length - khutbahCount})` },
    { key: "KHUTBAH", label: `Khutbah (${khutbahCount})` },
    { key: "PUBLISHED", label: `Published (${publishedCount})` },
    { key: "DRAFT", label: `Draft (${draftCount})` },
  ];

  return (
    <div className="space-y-5">
      {/* Main Tabs */}
      <div className="flex flex-wrap items-center gap-2">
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
        postMode === "list" ? (
          <div className="space-y-5">
            {/* KPI Stats */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  Total Publikasi
                </p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-slate-950">
                  {posts.length}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
                <p className="text-[11px] font-semibold tracking-wider text-emerald-800 uppercase">
                  Tayang (Published)
                </p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-950">
                  {publishedCount}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  Draft
                </p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                  {draftCount}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  Khutbah Jumat
                </p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                  {khutbahCount}
                </p>
              </div>
            </div>

            {lastSuccessBanner ? (
              <output className="block rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">
                {lastSuccessBanner}
              </output>
            ) : null}

            {/* Search, Filters & Primary CTA */}
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="w-full sm:max-w-sm">
                  <TextField
                    id="posts-search"
                    label="Cari Publikasi"
                    placeholder="Cari judul atau slug..."
                    leftIcon={Search}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button type="button" leftIcon={Plus} onClick={openCreatePost}>
                  Tambah Publikasi
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {filterChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => setPostFilter(chip.key)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition ${
                      postFilter === chip.key
                        ? "border-[#0f5c3a] bg-[#0f5c3a] text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-[#0f5c3a]"
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Posts Table */}
            {filteredPosts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <p className="text-sm font-medium text-slate-700">
                  {posts.length === 0
                    ? "Belum ada publikasi berita atau khutbah Jumat."
                    : "Tidak ada publikasi yang cocok dengan pencarian atau filter."}
                </p>
                {posts.length === 0 ? (
                  <div className="mt-4">
                    <Button
                      type="button"
                      leftIcon={Plus}
                      onClick={openCreatePost}
                    >
                      Buat Publikasi Pertama
                    </Button>
                  </div>
                ) : null}
              </div>
            ) : (
              <Table>
                <TableHead>
                  <TableRow>
                    <TableHeaderCell>Artikel / Khutbah</TableHeaderCell>
                    <TableHeaderCell>Jenis</TableHeaderCell>
                    <TableHeaderCell>Status</TableHeaderCell>
                    <TableHeaderCell>Tanggal</TableHeaderCell>
                    <TableHeaderCell className="text-right">
                      Aksi
                    </TableHeaderCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredPosts.map((post) => (
                    <TableRow key={post.id}>
                      <TableCell>
                        <button
                          type="button"
                          onClick={() => openEditPost(post)}
                          className="group flex cursor-pointer items-center gap-3 text-left"
                        >
                          <div className="relative h-11 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                            {post.coverImageUrl ? (
                              <Image
                                src={post.coverImageUrl}
                                alt={post.coverImageAlt ?? post.title}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-slate-400">
                                <FileText size={16} aria-hidden="true" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="line-clamp-1 text-sm font-semibold text-slate-950 transition group-hover:text-[#0f5c3a]">
                              {post.title}
                            </p>
                            <p className="truncate font-mono text-[11px] text-slate-500">
                              /{post.slug}
                            </p>
                          </div>
                        </button>
                      </TableCell>
                      <TableCell>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                          {post.type === "KHUTBAH" ? "KHUTBAH" : "NEWS"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                            post.status,
                          )}`}
                        >
                          {post.status}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-slate-600">
                        {formatDateShort(post.publishedAt ?? post.updatedAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <a
                            href={
                              post.status === "PUBLISHED"
                                ? `/publikasi/${encodeURIComponent(post.slug)}`
                                : `/api/draft/enable?slug=${encodeURIComponent(post.slug)}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Lihat publikasi"
                            title="Lihat"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition hover:bg-emerald-50 hover:text-[#0f5c3a]"
                          >
                            <ExternalLink size={14} aria-hidden="true" />
                          </a>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            aria-label="Edit publikasi"
                            title="Edit"
                            onClick={() => openEditPost(post)}
                          >
                            <Pencil size={14} />
                          </Button>
                          {canPublish ? (
                            <form action={deletePostAction}>
                              <input type="hidden" name="id" value={post.id} />
                              <Button
                                type="submit"
                                size="sm"
                                variant="ghost"
                                aria-label="Hapus publikasi"
                                title="Hapus"
                              >
                                <Trash2 size={14} />
                              </Button>
                            </form>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        ) : (
          /* Create / Edit Mode */
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  leftIcon={ArrowLeft}
                  onClick={() => {
                    setPostMode("list");
                    setEditingPostId(null);
                  }}
                >
                  Kembali ke Daftar
                </Button>
                <h2 className="text-sm font-bold text-slate-950">
                  {postMode === "edit"
                    ? "Edit Publikasi"
                    : "Tambah Publikasi Baru"}
                </h2>
              </div>
              {postMode === "edit" && slug ? (
                <a
                  href={`/api/draft/enable?slug=${encodeURIComponent(slug)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f5c3a] hover:underline"
                >
                  <ExternalLink size={13} aria-hidden="true" />
                  Pratinjau
                </a>
              ) : null}
            </div>

            <form
              key={`post-form-${editorSessionKey}`}
              action={postAction}
              className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12"
            >
              {editingPostId ? (
                <input type="hidden" name="id" value={editingPostId} />
              ) : null}

              {/* Kolom Kiri: Area Menulis Utama */}
              <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8">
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
                  <input type="hidden" name="bodyText" value={bodyJson} />
                  <RichTextEditor
                    key={`post-editor-${editorSessionKey}`}
                    draftKey={`ltmnu-post-${editingPostId ?? "new"}`}
                    initialJson={initialBodyJson || undefined}
                    minHeightClass="min-h-64"
                    onChangeJson={setBodyJson}
                  />
                </div>
              </section>

              {/* Kolom Kanan: Panel Publikasi, Cover & SEO */}
              <aside className="space-y-4 lg:sticky lg:top-0 lg:col-span-4">
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                    Pengaturan Tayang
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                    <SelectField
                      id="post-type"
                      name="type"
                      label="Jenis Publikasi"
                      value={postType}
                      onChange={(e) =>
                        setPostType(e.target.value as "NEWS" | "KHUTBAH")
                      }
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

                  {postState.message && !postState.ok ? (
                    <output className="block rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                      {postState.message}
                    </output>
                  ) : null}

                  <Button
                    type="submit"
                    fullWidth
                    leftIcon={Plus}
                    isLoading={isSavingPost}
                  >
                    {postMode === "edit"
                      ? "Perbarui Publikasi"
                      : "Simpan Publikasi"}
                  </Button>
                </div>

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
                    label="Alt Text Cover (Maks. 160 karakter)"
                    value={coverAlt}
                    onChange={(e) => setCoverAlt(e.target.value)}
                    placeholder="Deskripsi singkat gambar"
                  />
                </div>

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
          </div>
        )
      ) : galleryMode === "list" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs">
            <div>
              <h2 className="text-sm font-bold text-slate-950">
                Daftar Foto Galeri Dokumentasi ({galleryItems.length})
              </h2>
              <p className="text-xs text-slate-500">
                Dokumentasi kegiatan LTMNU Kota Tangerang.
              </p>
            </div>
            <Button
              type="button"
              leftIcon={Plus}
              onClick={() => setGalleryMode("create")}
            >
              Tambah Foto
            </Button>
          </div>

          {galleryState.message && galleryState.ok ? (
            <output className="block rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">
              {galleryState.message}
            </output>
          ) : null}

          {galleryItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-sm text-slate-600">
                Belum ada foto galeri dokumentasi.
              </p>
              <div className="mt-4">
                <Button
                  type="button"
                  leftIcon={Plus}
                  onClick={() => setGalleryMode("create")}
                >
                  Tambah Foto Pertama
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {galleryItems.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
                >
                  <div className="relative aspect-[16/10] w-full bg-slate-100">
                    <Image
                      src={item.imageUrl}
                      alt={item.imageAlt}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                        {item.category}
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-slate-950">
                        {item.title}
                      </h3>
                    </div>
                    <form
                      action={deleteGalleryItemAction}
                      className="mt-3 flex justify-end border-t border-slate-100 pt-2"
                    >
                      <input type="hidden" name="id" value={item.id} />
                      <Button
                        type="submit"
                        size="sm"
                        variant="outline"
                        leftIcon={Trash2}
                      >
                        Hapus
                      </Button>
                    </form>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <Button
              type="button"
              size="sm"
              variant="outline"
              leftIcon={ArrowLeft}
              onClick={() => setGalleryMode("list")}
            >
              Kembali ke Daftar
            </Button>
            <h2 className="text-sm font-bold text-slate-950">
              Tambah Foto Galeri Dokumentasi
            </h2>
          </div>

          <form
            action={galleryAction}
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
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
            <div className="grid grid-cols-[1fr_auto] items-end gap-2">
              <TextField
                id="gal-url"
                name="imageUrl"
                label="URL Gambar WebP"
                value={galleryUrl}
                onChange={(e) => setGalleryUrl(e.target.value)}
                required
              />
              <Button
                type="button"
                variant="outline"
                leftIcon={ImagePlus}
                className="h-[42px] shrink-0"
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
            {galleryState.message && !galleryState.ok ? (
              <output className="md:col-span-2 block rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {galleryState.message}
              </output>
            ) : null}
            <div className="md:col-span-2 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setGalleryMode("list")}
              >
                Batal
              </Button>
              <Button type="submit" leftIcon={Plus} isLoading={isSavingGallery}>
                Simpan Foto Galeri
              </Button>
            </div>
          </form>
        </section>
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
