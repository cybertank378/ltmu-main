import { createHealthController } from "@/app/api/health/_factory";

export async function GET() {
  return createHealthController().check();
}
