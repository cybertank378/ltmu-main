import type { NextRequest, NextResponse } from "next/server";
import { createPrivateFileController } from "@/app/api/files/_factory";

interface RouteContext {
  readonly params: Promise<{ documentId: string }>;
}

export async function GET(
  request: NextRequest,
  context: RouteContext,
): Promise<NextResponse> {
  const { documentId } = await context.params;
  return createPrivateFileController().streamDocument(request, documentId);
}
