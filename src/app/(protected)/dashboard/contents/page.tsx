import { ContentRestorePanel } from "@/sections/content/molecules/ContentRestorePanel";
import { ContentSection } from "@/sections/content/pages/ContentSection";
import { requireAdminSession } from "@/security/adminSession";

export default async function DashboardContentsPage() {
  await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  return (
    <div className="space-y-6">
      <ContentSection />
      <ContentRestorePanel />
    </div>
  );
}
