import type { NextRequest, NextResponse } from "next/server";
import { createPublicationController } from "@/app/api/publications/_factory";

interface RouteContext {
  readonly params: Promise<{ id: string }>;
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext,
): Promise<NextResponse> {
  const { id } = await context.params;
  const controller = createPublicationController();
  return controller.softDelete(id);
}
