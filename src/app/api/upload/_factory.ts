import { env } from "@/core/config/env";
import { getCmsContainer } from "@/core/di/container";
import { JoseTokenService } from "@/modules/auth/infrastructure/security/JoseTokenService";
import { WebpUploadService } from "@/modules/media/application/services/WebpUploadService";
import { WebpUploadController } from "@/modules/media/infrastructure/http/WebpUploadController";

export function createWebpUploadController(): WebpUploadController {
  const { storageService } = getCmsContainer();
  const service = new WebpUploadService(storageService);
  const tokenService = new JoseTokenService(env.JWT_SECRET, "8h");
  return new WebpUploadController(service, tokenService);
}
