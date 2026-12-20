import type { NextRequest, NextResponse } from "next/server";
import { createCmsPageController } from "@/app/api/cms/pages/_factory";

export async function GET(request: NextRequest): Promise<NextResponse> {
  return createCmsPageController().getPage(request);
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  return createCmsPageController().upsertPage(request);
}
