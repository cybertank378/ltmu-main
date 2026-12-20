import type { NextRequest, NextResponse } from "next/server";
import { createFinanceController } from "@/app/api/finance/_factory";

export async function POST(request: NextRequest): Promise<NextResponse> {
  return createFinanceController().handleQrisWebhook(request);
}
