import type { NextRequest, NextResponse } from "next/server";
import { createPremiumEcosystemController } from "@/app/api/premium/_factory";

interface RouteContext {
  readonly params: Promise<{ id: string }>;
}

export async function POST(
  request: NextRequest,
  context: RouteContext,
): Promise<NextResponse> {
  const { id } = await context.params;
  return createPremiumEcosystemController().publishAssetToHibah(request, id);
}
