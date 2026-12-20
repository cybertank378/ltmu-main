import { ContentSection } from "@/sections/content/pages/ContentSection";
import { requireAdminSession } from "@/security/adminSession";

export const instant = false;

export default async function DashboardContentsPage() {
  await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  return <ContentSection />;
}
