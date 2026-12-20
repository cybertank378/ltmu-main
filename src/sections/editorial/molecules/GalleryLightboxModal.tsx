"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect } from "react";
import type { GalleryItemRecord } from "@/modules/editorial/domain/interfaces/EditorialInterfaces";
import { Button } from "@/shared-ui/components/Button";

interface GalleryLightboxModalProps {
  readonly items: readonly GalleryItemRecord[];
  readonly activeIndex: number;
  readonly onChangeIndex: (nextIndex: number) => void;
  readonly onClose: () => void;
}

export function GalleryLightboxModal({
  items,
  activeIndex,
  onChangeIndex,
  onClose,
}: GalleryLightboxModalProps) {
  const current = items[activeIndex];

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft" && items.length > 1) {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      } else if (event.key === "ArrowRight" && items.length > 1) {
        onChangeIndex((activeIndex + 1) % items.length);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, items.length, onChangeIndex, onClose]);

  if (!current) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4"
    >
      <div className="w-full max-w-4xl rounded-2xl bg-slate-900 p-4 text-white shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
          <div>
            <p className="text-xs font-semibold text-amber-300">
              {current.category}
            </p>
            <h3 className="text-sm font-bold text-white">{current.title}</h3>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Tutup lightbox"
            onClick={onClose}
            className="text-white hover:bg-white/15"
          >
            <X size={18} />
          </Button>
        </div>

        <div className="relative mt-4 h-[60vh] w-full overflow-hidden rounded-xl bg-black">
          <Image
            src={current.imageUrl}
            alt={current.imageAlt}
            fill
            unoptimized
            className="object-contain"
          />
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-300">
            {current.caption ?? current.imageAlt}
          </p>
          {items.length > 1 ? (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                leftIcon={ChevronLeft}
                onClick={() =>
                  onChangeIndex((activeIndex - 1 + items.length) % items.length)
                }
                className="border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                Sebelumnya
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                rightIcon={ChevronRight}
                onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                className="border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                Berikutnya
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
