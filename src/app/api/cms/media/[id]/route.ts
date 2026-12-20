import type { NextRequest, NextResponse } from "next/server";
import { createMediaController } from "@/app/api/cms/media/_factory";

interface RouteContext {
  readonly params: Promise<{ id: string }>;
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
): Promise<NextResponse> {
  const { id } = await context.params;
  return createMediaController().updateAltText(request, id);
}
