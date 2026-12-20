import type { NextRequest } from "next/server";
import { createWebpUploadController } from "@/app/api/upload/_factory";

export async function POST(request: NextRequest) {
  return createWebpUploadController().upload(request);
}
