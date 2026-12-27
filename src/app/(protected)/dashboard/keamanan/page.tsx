import { connection } from "next/server";
import { createSecurityScoreService } from "@/app/api/security/score/_factory";
import { SITE_URL } from "@/core/seo/metadata";
import { SecurityScoreSection } from "@/sections/security/pages/SecurityScoreSection";
import { requireAdminSession } from "@/security/adminSession";

export const instant = false;

export default async function DashboardKeamananPage() {
  await connection();
  await requireAdminSession(["SUPER_ADMIN"]);

  const initialData = await createSecurityScoreService().getScore(SITE_URL);

  return (
    <SecurityScoreSection
      report={initialData.report}
      externalScores={initialData.externalScores}
      targetUrl={initialData.targetUrl}
      checkedAtIso={initialData.checkedAtIso}
    />
  );
}
