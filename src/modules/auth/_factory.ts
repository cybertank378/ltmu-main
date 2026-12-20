import { env } from "@/core/config/env";
import { AuthProxyService } from "@/modules/auth/application/services/AuthProxyService";
import { AuthBffController } from "@/modules/auth/infrastructure/http/AuthBffController";
import { TakmirAuthAdapter } from "@/modules/auth/infrastructure/http/TakmirAuthAdapter";

export function createAuthBffController(): AuthBffController {
  const upstreamClient = new TakmirAuthAdapter(env.TAKMIR_API_BASE_URL);
  const authService = new AuthProxyService(upstreamClient);
  return new AuthBffController(authService);
}
