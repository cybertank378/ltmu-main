import type { NextRequest, NextResponse } from "next/server";
import { createCrowdfundingController } from "@/app/api/crowdfunding/_factory";

export async function POST(request: NextRequest): Promise<NextResponse> {
  return createCrowdfundingController().handlePaymentWebhook(request);
}
