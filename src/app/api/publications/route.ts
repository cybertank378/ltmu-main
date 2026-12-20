import type { NextRequest, NextResponse } from "next/server";
import { createPublicationController } from "@/app/api/publications/_factory";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const controller = createPublicationController();
  return controller.list(request);
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const controller = createPublicationController();
  return controller.create(request);
}
