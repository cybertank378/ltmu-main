export interface ResultError {
  readonly code: string;
  readonly message: string;
  readonly statusCode?: number;
  readonly details?: Record<string, unknown>;
}

export class Result<T, E extends ResultError = ResultError> {
  public readonly isSuccess: boolean;
  public readonly isFailure: boolean;
  private readonly value?: T;
  private readonly error?: E;

  private constructor(isSuccess: boolean, value?: T, error?: E) {
    if (isSuccess && error !== undefined) {
      throw new Error("Result cannot be successful and contain an error.");
    }
    if (!isSuccess && error === undefined) {
      throw new Error("Failed Result must contain an error.");
    }

    this.isSuccess = isSuccess;
    this.isFailure = !isSuccess;
    this.value = value;
    this.error = error;
    Object.freeze(this);
  }

  public getValue(): T {
    if (!this.isSuccess) {
      throw new Error("Cannot retrieve value from a failed Result.");
    }
    return this.value as T;
  }

  public getError(): E {
    if (this.isSuccess || this.error === undefined) {
      throw new Error("Cannot retrieve error from a successful Result.");
    }
    return this.error;
  }

  public static ok<U, Err extends ResultError = ResultError>(
    value: U,
  ): Result<U, Err> {
    return new Result<U, Err>(true, value, undefined);
  }

  public static fail<U = never, Err extends ResultError = ResultError>(
    error: Err,
  ): Result<U, Err> {
    return new Result<U, Err>(false, undefined, error);
  }
}
