export class OptimisticLockError extends Error {
  public readonly code = "OPTIMISTIC_LOCK_CONFLICT";
  public readonly statusCode = 409;
  public readonly resource: string;
  public readonly resourceId: string;

  public constructor(
    resource: string,
    resourceId: string,
    message = "Terjadi konflik pembaruan serentak (optimistic lock). Silakan muat ulang dan coba lagi.",
  ) {
    super(message);
    this.name = "OptimisticLockError";
    this.resource = resource;
    this.resourceId = resourceId;
  }
}

export function isOptimisticLockError(
  error: unknown,
): error is OptimisticLockError {
  return error instanceof OptimisticLockError;
}
