import { ContentSection } from "@/sections/content/pages/ContentSection";
import { requireAdminSession } from "@/security/adminSession";

export default async function DashboardContentsPage() {
  await requireAdminSession(["SUPER_ADMIN", "EDITOR", "AUTHOR"]);
  return <ContentSection />;
}
