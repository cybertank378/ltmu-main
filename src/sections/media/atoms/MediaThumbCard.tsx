import Image from "next/image";
import type { MediaResponseDTO } from "@/modules/media/domain/dto/MediaDTO";
import { Button } from "@/shared-ui/components/Button";

interface MediaThumbCardProps {
  readonly media: MediaResponseDTO;
  readonly isSelected: boolean;
  readonly onSelect: (media: MediaResponseDTO) => void;
}

export function MediaThumbCard({
  media,
  isSelected,
  onSelect,
}: MediaThumbCardProps) {
  const sizeKb = Math.max(1, Math.round(media.sizeBytes / 1024));

  return (
    <article
      className={`flex flex-col justify-between rounded-xl border p-3 transition-colors ${
        isSelected
          ? "border-ltmnu-800 bg-ltmnu-50"
          : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    >
      <div className="space-y-2">
        <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-slate-100">
          {media.mimeType.startsWith("image/") ? (
            <Image
              src={media.publicUrl}
              alt={media.altTextId || media.fileName}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              unoptimized
              className="object-cover"
            />
          ) : (
            <span className="text-xs font-semibold uppercase text-slate-500">
              {media.mimeType}
            </span>
          )}
        </div>
        <p className="truncate text-xs font-semibold text-slate-900">
          {media.fileName}
        </p>
        <p className="text-[11px] text-slate-500">
          {sizeKb} KB • {media.storageProvider}
        </p>
      </div>

      <div className="mt-3">
        <Button
          type="button"
          size="sm"
          fullWidth
          variant={isSelected ? "filled" : "outline"}
          onClick={() => onSelect(media)}
        >
          {isSelected ? "Dipilih" : "Pilih Media"}
        </Button>
      </div>
    </article>
  );
}
