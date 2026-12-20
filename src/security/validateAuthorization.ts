import type { Result, ResultError } from "@/core/base/Result";
import type { AuthenticatedActor, Permission } from "@/security/Permissions";
import {
  evaluatePolicy,
  type PolicyEvaluationContext,
} from "@/security/policyEngine";

export function validateAuthorization(
  actor: AuthenticatedActor | null,
  permission: Permission,
  context?: PolicyEvaluationContext,
): Result<void, ResultError> {
  return evaluatePolicy(actor, permission, context);
}
