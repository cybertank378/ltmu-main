import { sanitizeContentBody } from "@/core/security/richText";
import type { ContentResponseDTO } from "@/modules/cms/domain/dto/ContentResponseDTO";
import { tryParseTiptapDoc } from "@/modules/organization/domain/value-objects/orgRichText";
import { ContentDetailField } from "@/sections/content/atoms/ContentDetailField";
import { RichTextRenderer } from "@/sections/editorial/atoms/RichTextRenderer";

interface ContentDetailCardProps {
  readonly content: ContentResponseDTO;
}

export function ContentDetailCard({ content }: ContentDetailCardProps) {
  const tiptapDoc = content.body ? tryParseTiptapDoc(content.body) : null;
  const safeBody =
    content.body && !tiptapDoc ? sanitizeContentBody(content.body) : null;

  return (
    <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ContentDetailField label="Judul Konten" value={content.title} />
        <ContentDetailField label="Kode / Slug" value={content.code} mono />
        <ContentDetailField
          label="Bahasa / Status"
          value={`${content.locale.toUpperCase()} • ${content.status}`}
        />
        <ContentDetailField label="Versi" value={`v${content.version}`} mono />
        <ContentDetailField
          label="SEO Title"
          value={content.seoTitle ?? "Mengikuti judul"}
        />
        <ContentDetailField
          label="SEO Description"
          value={content.seoDescription ?? "—"}
        />
      </div>

      <div className="border-t border-slate-100 pt-4">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
          Isi Konten Halaman
        </p>
        {tiptapDoc ? (
          <div className="mt-2 rounded-xl border border-slate-100 bg-slate-50 p-4">
            <RichTextRenderer content={tiptapDoc} />
          </div>
        ) : safeBody ? (
          <div className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
            {safeBody}
          </div>
        ) : (
          <p className="mt-2 text-xs italic text-slate-500">
            Belum ada isi konten halaman.
          </p>
        )}
      </div>

      <div className="border-t border-slate-100 pt-4">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
          Blok Seksi Frontend ({content.sections.length})
        </p>
        {content.sections.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">
            Belum ada blok seksi terlampir.
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {content.sections.map((section) => (
              <div
                key={section.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
              >
                <span className="font-semibold text-slate-800">
                  #{section.sortOrder} • {section.sectionType}
                </span>
                <span className="text-slate-500">
                  {section.isVisible ? "Tampil" : "Tersembunyi"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
