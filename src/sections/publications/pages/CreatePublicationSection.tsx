import { CreatePublicationView } from "@/sections/publications/organisms/CreatePublicationView";

interface CreatePublicationSectionProps {
  readonly authorUserId: string;
}

export function CreatePublicationSection({
  authorUserId,
}: CreatePublicationSectionProps) {
  return <CreatePublicationView authorUserId={authorUserId} />;
}
