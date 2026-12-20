import type { NextRequest } from "next/server";
import { createContentController } from "@/app/api/contents/_factory";

export async function GET(request: NextRequest) {
  return createContentController().paginate(request);
}

export async function POST(request: NextRequest) {
  return createContentController().create(request);
}
