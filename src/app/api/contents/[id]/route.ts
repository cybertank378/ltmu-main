import type { NextRequest } from "next/server";
import { createContentController } from "@/app/api/contents/_factory";

interface RouteContext {
  readonly params: Promise<{ readonly id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return createContentController().getById(id);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return createContentController().update(request, id);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return createContentController().delete(request, id);
}
