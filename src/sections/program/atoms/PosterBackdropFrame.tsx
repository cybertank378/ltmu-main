import Image from "next/image";
import type { ReactNode } from "react";

interface PosterBackdropFrameProps {
  readonly imageUrl: string | null;
  readonly alt: string;
  readonly sizes: string;
  readonly fallback: ReactNode;
  readonly className?: string;
}

export function PosterBackdropFrame({
  imageUrl,
  alt,
  sizes,
  fallback,
  className = "aspect-[4/3] w-full",
}: PosterBackdropFrameProps) {
  return (
    <div
      className={`relative overflow-hidden border-b border-slate-100 bg-slate-100 ${className}`}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={alt}
          fill
          sizes={sizes}
          className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        fallback
      )}
    </div>
  );
}
