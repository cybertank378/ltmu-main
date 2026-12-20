import { getCmsContainer } from "@/core/di/container";
import { CashbookSection } from "@/sections/cashbook/pages/CashbookSection";
import { requireAdminSession } from "@/security/adminSession";

export const instant = false;

export default async function DashboardKeuanganPage() {
  await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const { getFinancialSummaryUseCase } = getCmsContainer();
  const data = await getFinancialSummaryUseCase.execute(100);

  return (
    <CashbookSection summary={data.summary} transactions={data.transactions} />
  );
}
