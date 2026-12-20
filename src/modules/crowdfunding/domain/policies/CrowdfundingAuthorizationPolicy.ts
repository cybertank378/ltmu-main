import type { Result, ResultError } from "@/core/base/Result";
import type { AuthenticatedActor } from "@/security/Permissions";
import { validateAuthorization } from "@/security/validateAuthorization";

export class CrowdfundingAuthorizationPolicy {
  public canCreate(
    actor: AuthenticatedActor | null,
    masjidId: string,
  ): Result<void, ResultError> {
    return validateAuthorization(actor, "campaign:create", {
      targetMasjidId: masjidId,
    });
  }

  public canApproveClaim(
    actor: AuthenticatedActor | null,
    masjidId: string,
  ): Result<void, ResultError> {
    return validateAuthorization(actor, "campaign:approve_claim", {
      targetMasjidId: masjidId,
    });
  }

  public canConfirmHandover(
    actor: AuthenticatedActor | null,
    masjidId: string,
  ): Result<void, ResultError> {
    return validateAuthorization(actor, "campaign:confirm_handover", {
      targetMasjidId: masjidId,
    });
  }
}
