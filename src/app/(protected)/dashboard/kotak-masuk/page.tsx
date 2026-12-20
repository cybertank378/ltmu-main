import { getCmsContainer } from "@/core/di/container";
import { ContactSection } from "@/sections/contact/pages/ContactSection";
import { requireAdminSession } from "@/security/adminSession";

export const instant = false;

export default async function DashboardKotakMasukPage() {
  await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const { contactRepository } = getCmsContainer();
  const submissions = await contactRepository.list(100);

  return <ContactSection submissions={submissions} />;
}
