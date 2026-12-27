import type { NextRequest, NextResponse } from "next/server";
import { createSecurityScoreController } from "@/app/api/security/score/_factory";

export async function GET(request: NextRequest): Promise<NextResponse> {
  return createSecurityScoreController().getScore(request);
}
