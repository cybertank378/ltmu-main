import { CmsOverviewView } from "@/sections/dashboard/organisms/CmsOverviewView";
import type { CmsOverviewData } from "@/sections/dashboard/types/CmsOverviewTypes";

interface CmsOverviewSectionProps {
  readonly data: CmsOverviewData;
}

export function CmsOverviewSection({ data }: CmsOverviewSectionProps) {
  return <CmsOverviewView data={data} />;
}
