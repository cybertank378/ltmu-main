import { ContentDetailView } from "@/sections/content/organisms/ContentDetailView";

interface ContentDetailSectionProps {
  readonly contentId: string;
}

export function ContentDetailSection({ contentId }: ContentDetailSectionProps) {
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
        Detail Konten Frontend
      </h1>
      <ContentDetailView contentId={contentId} />
    </div>
  );
}
