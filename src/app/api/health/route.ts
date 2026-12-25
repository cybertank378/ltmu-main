import { connection } from "next/server";
import { createHealthController } from "@/app/api/health/_factory";

export async function GET() {
  await connection();
  return createHealthController().check();
}
