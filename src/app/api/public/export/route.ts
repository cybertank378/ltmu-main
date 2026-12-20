import type { NextRequest, NextResponse } from "next/server";
import { createPublicPortalController } from "@/app/api/public/_factory";

export async function GET(request: NextRequest): Promise<NextResponse> {
  return createPublicPortalController().exportCsv(request);
}
