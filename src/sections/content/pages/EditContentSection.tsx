import { EditContentView } from "@/sections/content/organisms/EditContentView";

interface EditContentSectionProps {
  readonly contentId: string;
}

export function EditContentSection({ contentId }: EditContentSectionProps) {
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-950">
        Edit Konten Frontend
      </h1>
      <EditContentView contentId={contentId} />
    </div>
  );
}
