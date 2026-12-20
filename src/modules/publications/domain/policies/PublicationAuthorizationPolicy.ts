import type { Result, ResultError } from "@/core/base/Result";
import type { AuthenticatedActor } from "@/security/Permissions";
import { validateAuthorization } from "@/security/validateAuthorization";

export class PublicationAuthorizationPolicy {
  public canCreate(
    actor: AuthenticatedActor | null,
  ): Result<void, ResultError> {
    return validateAuthorization(actor, "publication:create");
  }

  public canUpdate(
    actor: AuthenticatedActor | null,
  ): Result<void, ResultError> {
    return validateAuthorization(actor, "publication:update");
  }

  public canDelete(
    actor: AuthenticatedActor | null,
  ): Result<void, ResultError> {
    return validateAuthorization(actor, "publication:delete");
  }

  public canRestore(
    actor: AuthenticatedActor | null,
  ): Result<void, ResultError> {
    return validateAuthorization(actor, "publication:restore");
  }
}
