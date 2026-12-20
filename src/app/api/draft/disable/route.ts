import type { NextRequest } from "next/server";
import { createDraftModeController } from "@/app/api/draft/_factory";

export async function GET(request: NextRequest) {
  return createDraftModeController().disable(request);
}
