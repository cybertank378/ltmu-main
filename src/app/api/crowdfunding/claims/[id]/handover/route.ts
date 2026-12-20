import type { NextRequest, NextResponse } from "next/server";
import { createCrowdfundingController } from "@/app/api/crowdfunding/_factory";

interface RouteContext {
  readonly params: Promise<{ id: string }>;
}

export async function POST(
  request: NextRequest,
  context: RouteContext,
): Promise<NextResponse> {
  const { id } = await context.params;
  return createCrowdfundingController().confirmHandover(request, id);
}
