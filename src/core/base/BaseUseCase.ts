import type { Result, ResultError } from "@/core/base/Result";

export abstract class BaseUseCase<
  TInput,
  TOutput,
  TError extends ResultError = ResultError,
> {
  public abstract execute(input: TInput): Promise<Result<TOutput, TError>>;
}
