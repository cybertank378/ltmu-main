import { ContentHeroCard } from "@/sections/content/atoms/ContentHeroCard";

interface ContentHeroViewProps {
  readonly total: number;
  readonly publishedCount: number;
  readonly draftCount: number;
}

export function ContentHeroView({
  total,
  publishedCount,
  draftCount,
}: ContentHeroViewProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <ContentHeroCard label="Total Konten Halaman" value={String(total)} />
      <ContentHeroCard
        label="Tayang (Published)"
        value={String(publishedCount)}
      />
      <ContentHeroCard label="Draft" value={String(draftCount)} />
    </div>
  );
}
