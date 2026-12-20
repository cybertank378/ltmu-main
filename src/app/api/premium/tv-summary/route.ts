import type { NextRequest, NextResponse } from "next/server";
import { createPremiumEcosystemController } from "@/app/api/premium/_factory";

export async function GET(request: NextRequest): Promise<NextResponse> {
  return createPremiumEcosystemController().getTvSummary(request);
}
