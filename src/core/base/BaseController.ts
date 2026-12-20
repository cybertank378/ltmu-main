import { NextResponse } from "next/server";
import type { ResultError } from "@/core/base/Result";

export interface ApiSuccessBody<T> {
  readonly success: true;
  readonly data: T;
  readonly meta?: Record<string, unknown>;
}

export interface ApiErrorBody {
  readonly success: false;
  readonly error: {
    readonly code: string;
    readonly message: string;
    readonly details?: Record<string, unknown>;
  };
}

export abstract class BaseController {
  protected ok<T>(
    data: T,
    meta?: Record<string, unknown>,
  ): NextResponse<ApiSuccessBody<T>> {
    return NextResponse.json(
      meta ? { success: true, data, meta } : { success: true, data },
      { status: 200 },
    );
  }

  protected created<T>(data: T): NextResponse<ApiSuccessBody<T>> {
    return NextResponse.json({ success: true, data }, { status: 201 });
  }

  protected fail(
    error: ResultError,
    fallbackStatus = 400,
  ): NextResponse<ApiErrorBody> {
    const status = error.statusCode ?? fallbackStatus;
    return NextResponse.json(
      {
        success: false,
        error: {
          code: error.code,
          message: error.message,
          ...(error.details ? { details: error.details } : {}),
        },
      },
      { status },
    );
  }

  protected badRequest(
    message: string,
    details?: Record<string, unknown>,
  ): NextResponse<ApiErrorBody> {
    return this.fail(
      { code: "BAD_REQUEST", message, statusCode: 400, details },
      400,
    );
  }

  protected unauthorized(
    message = "Authentication required.",
  ): NextResponse<ApiErrorBody> {
    return this.fail({ code: "UNAUTHORIZED", message, statusCode: 401 }, 401);
  }

  protected forbidden(message = "Access denied."): NextResponse<ApiErrorBody> {
    return this.fail({ code: "FORBIDDEN", message, statusCode: 403 }, 403);
  }

  protected notFound(
    message = "Resource not found.",
  ): NextResponse<ApiErrorBody> {
    return this.fail({ code: "NOT_FOUND", message, statusCode: 404 }, 404);
  }

  protected unprocessableEntity(
    message: string,
    details?: Record<string, unknown>,
  ): NextResponse<ApiErrorBody> {
    return this.fail(
      { code: "VALIDATION_ERROR", message, statusCode: 422, details },
      422,
    );
  }

  protected internalServerError(
    message = "An unexpected internal error occurred.",
  ): NextResponse<ApiErrorBody> {
    return this.fail(
      { code: "INTERNAL_SERVER_ERROR", message, statusCode: 500 },
      500,
    );
  }
}
