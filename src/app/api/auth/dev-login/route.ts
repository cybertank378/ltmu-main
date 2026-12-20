import type { NextRequest } from "next/server";
import { createAuthBffController } from "@/app/api/auth/_factory";

export async function POST(request: NextRequest) {
  const controller = createAuthBffController();
  return controller.devLogin(request);
}
