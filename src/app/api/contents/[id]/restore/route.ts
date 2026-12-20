import type { NextRequest } from "next/server";
import { createContentController } from "@/app/api/contents/_factory";

interface RouteContext {
  readonly params: Promise<{ readonly id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return createContentController().restore(request, id);
}
