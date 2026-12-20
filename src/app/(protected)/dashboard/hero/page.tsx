import { getCmsContainer } from "@/core/di/container";
import { HeroSliderSection } from "@/sections/hero/pages/HeroSliderSection";
import { requireAdminSession } from "@/security/adminSession";

export const instant = false;

export default async function DashboardHeroPage() {
  await requireAdminSession(["SUPER_ADMIN", "ADMIN_LTMNU"]);
  const { heroSlideRepository } = getCmsContainer();
  const slides = await heroSlideRepository.listAll();

  return <HeroSliderSection slides={slides} />;
}
