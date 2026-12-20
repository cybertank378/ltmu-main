import type { NextResponse } from "next/server";
import { createPublicPortalController } from "@/app/api/public/_factory";

export async function GET(): Promise<NextResponse> {
  return createPublicPortalController().dashboard();
}
