import type { NextRequest, NextResponse } from "next/server";
import { createMediaController } from "@/app/api/cms/media/_factory";

export async function GET(request: NextRequest): Promise<NextResponse> {
  return createMediaController().list(request);
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  return createMediaController().upload(request);
}
