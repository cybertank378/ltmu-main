"use client";

import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Code2,
  Eye,
  Heading2,
  Heading3,
  Heading4,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  RotateCcw,
} from "lucide-react";
import { useEffect, useState } from "react";
import { isSafeRichTextHref } from "@/modules/editorial/domain/value-objects/RichTextJson";
import { MediaLibraryModal } from "@/sections/media/organisms/MediaLibraryModal";
import { Button } from "@/shared-ui/components/Button";
import TextField from "@/shared-ui/components/TextField";

export interface RichTextEditorProps {
  readonly draftKey?: string;
  readonly initialJson?: string;
  readonly placeholder?: string;
  readonly mediaFolder?: string;
  readonly minHeightClass?: string;
  readonly onChangeJson: (serializedJson: string) => void;
}

export function RichTextEditor({
  draftKey = "ltmnu-post-draft",
  initialJson,
  placeholder = "Mulai menulis konten di sini...",
  mediaFolder = "posts",
  minHeightClass = "min-h-64",
  onChangeJson,
}: RichTextEditorProps) {
  const [mediaOpen, setMediaOpen] = useState(false);
  const [linkInputOpen, setLinkInputOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [sourceMode, setSourceMode] = useState(false);
  const [htmlSource, setHtmlSource] = useState("");

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: false,
      }),
      LinkExtension.configure({
        openOnClick: false,
        validate: (href) => isSafeRichTextHref(href),
      }),
      ImageExtension.configure({
        inline: false,
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: initialJson ? JSON.parse(initialJson) : "",
    editorProps: {
      attributes: {
        class: `${minHeightClass} p-4 text-sm leading-relaxed text-slate-800 focus:outline-none prose prose-sm max-w-none`,
      },
    },
    onUpdate({ editor: currentEditor }) {
      const serialized = JSON.stringify(currentEditor.getJSON());
      onChangeJson(serialized);
      try {
        window.localStorage.setItem(draftKey, serialized);
        setSavedNotice("Draft tersimpan otomatis di browser");
      } catch {
        // Ignore storage quota errors
      }
    },
  });

  useEffect(() => {
    if (!editor || initialJson) {
      return;
    }
    try {
      const cached = window.localStorage.getItem(draftKey);
      if (cached) {
        const parsed: unknown = JSON.parse(cached);
        editor.commands.setContent(parsed as Record<string, unknown>);
        onChangeJson(cached);
        setSavedNotice("Draft lokal dipulihkan otomatis");
      }
    } catch {
      // Ignore malformed draft
    }
  }, [draftKey, editor, initialJson, onChangeJson]);

  function applySafeLink() {
    if (!editor) {
      return;
    }
    if (!isSafeRichTextHref(linkUrl)) {
      setLinkError("Tautan wajib menggunakan protokol https:// atau mailto:.");
      return;
    }
    setLinkError(null);
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: linkUrl.trim() })
      .run();
    setLinkInputOpen(false);
    setLinkUrl("https://");
  }

  function applyHtmlSource(nextHtml: string, returnToVisual: boolean) {
    if (!editor) {
      return;
    }
    editor.commands.setContent(nextHtml, { emitUpdate: true });
    if (returnToVisual) {
      setSourceMode(false);
    } else {
      setHtmlSource(editor.getHTML());
    }
    setSavedNotice("HTML dikonversi ke Tiptap JSON aman");
  }

  function toggleSourceMode() {
    if (!editor) {
      return;
    }
    if (sourceMode) {
      applyHtmlSource(htmlSource, true);
      return;
    }
    setHtmlSource(editor.getHTML());
    setLinkInputOpen(false);
    setSourceMode(true);
  }

  function clearDraft() {
    if (!editor) {
      return;
    }
    editor.commands.clearContent();
    setHtmlSource("");
    onChangeJson("");
    try {
      window.localStorage.removeItem(draftKey);
    } catch {
      // Ignore
    }
    setSavedNotice("Draft lokal dibersihkan");
  }

  if (!editor) {
    return (
      <div
        className={`${minHeightClass} rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-500`}
      >
        Memuat Tiptap Block Editor...
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-xl border border-slate-300 bg-white">
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 p-2">
          <Button
            type="button"
            size="sm"
            variant={
              !sourceMode && editor.isActive("heading", { level: 2 })
                ? "primary"
                : "ghost"
            }
            aria-label="Heading 2"
            disabled={sourceMode}
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            <Heading2 size={15} />
          </Button>
          <Button
            type="button"
            size="sm"
            variant={
              !sourceMode && editor.isActive("heading", { level: 3 })
                ? "primary"
                : "ghost"
            }
            aria-label="Heading 3"
            disabled={sourceMode}
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 3 }).run()
            }
          >
            <Heading3 size={15} />
          </Button>
          <Button
            type="button"
            size="sm"
            variant={
              !sourceMode && editor.isActive("heading", { level: 4 })
                ? "primary"
                : "ghost"
            }
            aria-label="Heading 4"
            disabled={sourceMode}
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 4 }).run()
            }
          >
            <Heading4 size={15} />
          </Button>
          <Button
            type="button"
            size="sm"
            variant={
              !sourceMode && editor.isActive("bold") ? "primary" : "ghost"
            }
            aria-label="Tebal"
            disabled={sourceMode}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold size={15} />
          </Button>
          <Button
            type="button"
            size="sm"
            variant={
              !sourceMode && editor.isActive("italic") ? "primary" : "ghost"
            }
            aria-label="Miring"
            disabled={sourceMode}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic size={15} />
          </Button>
          <Button
            type="button"
            size="sm"
            variant={
              !sourceMode && editor.isActive("bulletList") ? "primary" : "ghost"
            }
            aria-label="Daftar Poin"
            disabled={sourceMode}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <List size={15} />
          </Button>
          <Button
            type="button"
            size="sm"
            variant={
              !sourceMode && editor.isActive("orderedList")
                ? "primary"
                : "ghost"
            }
            aria-label="Daftar Bernomor"
            disabled={sourceMode}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered size={15} />
          </Button>
          <Button
            type="button"
            size="sm"
            variant={
              !sourceMode && editor.isActive("blockquote") ? "primary" : "ghost"
            }
            aria-label="Kutipan"
            disabled={sourceMode}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          >
            <Quote size={15} />
          </Button>
          <Button
            type="button"
            size="sm"
            variant={
              !sourceMode && editor.isActive("link") ? "primary" : "ghost"
            }
            aria-label="Sisipkan Tautan Aman"
            disabled={sourceMode}
            onClick={() => setLinkInputOpen((prev) => !prev)}
          >
            <Link2 size={15} />
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            aria-label="Sisipkan Gambar dari Media Library"
            disabled={sourceMode}
            onClick={() => setMediaOpen(true)}
          >
            <ImagePlus size={15} />
          </Button>
          <div className="ml-auto flex items-center gap-1">
            <Button
              type="button"
              size="sm"
              variant={sourceMode ? "primary" : "ghost"}
              leftIcon={sourceMode ? Eye : Code2}
              aria-pressed={sourceMode}
              onClick={toggleSourceMode}
            >
              {sourceMode ? "Visual" : "HTML"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              leftIcon={RotateCcw}
              onClick={clearDraft}
            >
              Bersihkan
            </Button>
          </div>
        </div>

        {linkInputOpen && !sourceMode ? (
          <div className="flex flex-col gap-2 border-b border-slate-200 bg-emerald-50/50 p-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <TextField
                id="tiptap-link-url"
                label="URL Tautan (hanya https:// atau mailto:)"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                error={linkError ?? undefined}
              />
            </div>
            <Button type="button" size="sm" onClick={applySafeLink}>
              Terapkan Tautan
            </Button>
          </div>
        ) : null}

        {sourceMode ? (
          <div className="space-y-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-3 py-2 text-[11px] text-slate-300">
              <span>
                Mode HTML — dikonversi otomatis ke Tiptap JSON aman (hanya tag
                dan tautan <code className="text-emerald-300">https://</code> /{" "}
                <code className="text-emerald-300">mailto:</code> yang
                didukung).
              </span>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => applyHtmlSource(htmlSource, false)}
              >
                Terapkan HTML
              </Button>
            </div>
            <textarea
              aria-label="Editor kode HTML"
              className={`${minHeightClass} block w-full resize-y bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-100 focus:outline-none`}
              value={htmlSource}
              spellCheck={false}
              onChange={(event) => setHtmlSource(event.target.value)}
              onBlur={() =>
                editor.commands.setContent(htmlSource, { emitUpdate: true })
              }
            />
          </div>
        ) : (
          <EditorContent editor={editor} />
        )}
      </div>

      {savedNotice ? (
        <p className="text-[11px] font-medium text-slate-500">{savedNotice}</p>
      ) : null}

      {mediaOpen ? (
        <MediaLibraryModal
          folder={mediaFolder}
          onClose={() => setMediaOpen(false)}
          onSelect={(asset) => {
            editor
              .chain()
              .focus()
              .setImage({ src: asset.url, alt: asset.alt })
              .run();
          }}
        />
      ) : null}
    </div>
  );
}
