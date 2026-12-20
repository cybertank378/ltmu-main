"use client";

import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import { deleteHeroSlideAction } from "@/modules/cms/presentation/actions/CmsCoreActions";
import type { HeroSlideRecord } from "@/modules/hero/domain/interfaces/HeroSlideInterfaces";
import { Button } from "@/shared-ui/components/Button";

export interface HeroSlideCardProps {
  readonly slide: HeroSlideRecord;
  readonly isEditing: boolean;
  readonly onEdit: (slide: HeroSlideRecord) => void;
}

export function HeroSlideCard({
  slide,
  isEditing,
  onEdit,
}: HeroSlideCardProps) {
  return (
    <article
      className={`flex flex-col overflow-hidden rounded-xl border bg-white shadow-xs transition-colors ${
        isEditing
          ? "border-ltmnu-600 ring-2 ring-ltmnu-200"
          : "border-slate-200 hover:border-ltmnu-300"
      }`}
    >
      <div className="relative aspect-[16/9] w-full bg-slate-900">
        {/* biome-ignore lint/performance/noImgElement: Dynamic uploaded hero banner preview */}
        <img
          src={slide.imageUrl}
          alt={slide.imageAlt}
          className="h-full w-full object-cover"
        />
        <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
          <span className="rounded-full bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] font-bold text-white backdrop-blur-xs">
            #{slide.sortOrder}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
              slide.isActive
                ? "bg-emerald-500 text-white"
                : "bg-slate-700/90 text-slate-200"
            }`}
          >
            {slide.isActive ? "Aktif" : "Draft"}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-1.5">
          <h3 className="line-clamp-1 text-sm font-bold text-slate-950">
            {slide.title}
          </h3>
          <p className="line-clamp-2 text-xs text-slate-600">
            {slide.subtitle}
          </p>
          {slide.ctaLabel ? (
            <p className="inline-flex items-center gap-1 rounded-md bg-ltmnu-50 px-2 py-0.5 text-[11px] font-semibold text-ltmnu-900">
              <ExternalLink size={11} aria-hidden="true" />
              <span>Tombol: {slide.ctaLabel}</span>
            </p>
          ) : null}
        </div>

        <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
          <Button
            type="button"
            size="sm"
            variant="outline"
            leftIcon={Pencil}
            onClick={() => onEdit(slide)}
          >
            Edit
          </Button>
          <form action={deleteHeroSlideAction}>
            <input type="hidden" name="id" value={slide.id} />
            <Button
              type="submit"
              size="sm"
              variant="outline"
              leftIcon={Trash2}
              className="border-rose-200 text-rose-700 hover:bg-rose-50"
            >
              Hapus
            </Button>
          </form>
        </div>
      </div>
    </article>
  );
}
