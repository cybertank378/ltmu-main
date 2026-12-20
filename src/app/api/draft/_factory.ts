import { env } from "@/core/config/env";
import { JoseTokenService } from "@/modules/auth/infrastructure/security/JoseTokenService";
import { DraftModeService } from "@/modules/editorial/application/services/DraftModeService";
import { DraftModeController } from "@/modules/editorial/infrastructure/http/DraftModeController";

export function createDraftModeController(): DraftModeController {
  const tokenService = new JoseTokenService(env.JWT_SECRET, "8h");
  const service = new DraftModeService(tokenService);
  return new DraftModeController(service);
}
