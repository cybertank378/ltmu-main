import type { Result, ResultError } from "@/core/base/Result";
import type { AuthenticatedActor } from "@/security/Permissions";
import { validateAuthorization } from "@/security/validateAuthorization";

export class FinanceAuthorizationPolicy {
  public canRead(
    actor: AuthenticatedActor | null,
    masjidId: string,
  ): Result<void, ResultError> {
    return validateAuthorization(actor, "finance:read", {
      targetMasjidId: masjidId,
    });
  }

  public canRecord(
    actor: AuthenticatedActor | null,
    masjidId: string,
  ): Result<void, ResultError> {
    return validateAuthorization(actor, "finance:record", {
      targetMasjidId: masjidId,
    });
  }

  public canExport(
    actor: AuthenticatedActor | null,
    masjidId: string,
  ): Result<void, ResultError> {
    return validateAuthorization(actor, "finance:export", {
      targetMasjidId: masjidId,
    });
  }
}
