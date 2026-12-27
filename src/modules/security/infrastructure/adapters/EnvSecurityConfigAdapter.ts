import { env } from "@/core/config/env";
import type {
  SecurityEnvConfigSnapshot,
  SecurityEnvProviderPort,
} from "@/modules/security/domain/interfaces/SecurityScoreInterfaces";

export class EnvSecurityConfigAdapter implements SecurityEnvProviderPort {
  public getSnapshot(): SecurityEnvConfigSnapshot {
    return {
      hasStrongSessionSecret: Boolean(
        env.SESSION_SECRET && env.SESSION_SECRET.length >= 32,
      ),
      hasStrongJwtSecret: Boolean(
        env.JWT_SECRET && env.JWT_SECRET.length >= 32,
      ),
      ssoCookieSecure: env.SSO_COOKIE_SECURE,
      isProduction: process.env.NODE_ENV === "production",
    };
  }
}
