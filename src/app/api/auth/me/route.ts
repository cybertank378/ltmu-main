import type { NextRequest, NextResponse } from "next/server";
import { createAuthBffController } from "@/app/api/auth/_factory";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const controller = createAuthBffController();
  return controller.me(request);
}
