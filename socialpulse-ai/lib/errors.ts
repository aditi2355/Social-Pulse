import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { logger } from "@/lib/logger";

export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR"
  | "INSTAGRAM_PERSONAL_ACCOUNT";

type ErrorEnvelope = {
  error: {
    code: ErrorCode;
    message: string;
    details?: Record<string, unknown>;
  };
};

export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;
  public readonly details?: Record<string, unknown>;

  public constructor(code: ErrorCode, message: string, statusCode: number, details?: Record<string, unknown>) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

function flattenZodError(error: ZodError): Record<string, unknown> {
  const flattened = error.flatten();
  return {
    formErrors: flattened.formErrors,
    fieldErrors: flattened.fieldErrors
  };
}

export function toErrorResponse(error: AppError): NextResponse<ErrorEnvelope> {
  return NextResponse.json(
    {
      error: {
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {})
      }
    },
    { status: error.statusCode }
  );
}

export function errorResponse(
  code: ErrorCode,
  message: string,
  details?: Record<string, unknown>,
  statusCode?: number
): NextResponse<ErrorEnvelope> {
  const resolvedStatusCode =
    statusCode ??
    (code === "VALIDATION_ERROR"
      ? 400
      : code === "UNAUTHORIZED"
        ? 401
        : code === "NOT_FOUND"
          ? 404
          : code === "RATE_LIMITED"
            ? 429
            : code === "INSTAGRAM_PERSONAL_ACCOUNT"
              ? 400
              : 500);

  return toErrorResponse(new AppError(code, message, resolvedStatusCode, details));
}

export function handleRouteError(error: unknown): NextResponse<ErrorEnvelope> {
  if (error instanceof ZodError) {
    return toErrorResponse(new AppError("VALIDATION_ERROR", "Request validation failed.", 400, flattenZodError(error)));
  }

  if (error instanceof AppError) {
    if (error.statusCode >= 500) {
      logger.error({ err: error, code: error.code }, "Application route error");
    }
    return toErrorResponse(error);
  }

  logger.error({ err: error }, "Unhandled route error");
  return toErrorResponse(new AppError("INTERNAL_ERROR", "An unexpected server error occurred.", 500));
}
