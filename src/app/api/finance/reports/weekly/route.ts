import type { NextRequest, NextResponse } from "next/server";
import { createFinanceController } from "@/app/api/finance/_factory";

export async function GET(request: NextRequest): Promise<NextResponse> {
  return createFinanceController().generateWeeklyReport(request);
}
