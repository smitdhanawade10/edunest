import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";

export class HttpError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.details = details;
  }
}

export function jsonError(status: number, message: string, details?: unknown) {
  return NextResponse.json(
    details ? { error: message, details } : { error: message },
    { status }
  );
}

export function handleApiError(err: unknown) {
  if (err instanceof HttpError) {
    return jsonError(err.status, err.message, err.details);
  }

  if (err instanceof ZodError) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of err.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return jsonError(400, err.issues[0]?.message ?? "Validation failed.", fieldErrors);
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return jsonError(409, "A conflicting record already exists.");
    }
    if (err.code === "P2025") {
      return jsonError(404, "Record not found.");
    }
    if (err.code === "P2003") {
      return jsonError(400, "Invalid reference.");
    }
  }

  // Handle common AWS Cognito SDK errors cleanly
  if (err && typeof err === "object" && "name" in err) {
    const awsErr = err as { name: string; message?: string };
    switch (awsErr.name) {
      case "UsernameExistsException":
        return jsonError(409, "An account with this email already exists.");
      case "CodeMismatchException":
        return jsonError(400, "Invalid verification or reset code.");
      case "ExpiredCodeException":
        return jsonError(400, "Code has expired. Please request a new one.");
      case "UserNotConfirmedException":
        return jsonError(403, "Please verify your email address before logging in.");
      case "NotAuthorizedException":
        return jsonError(401, "Invalid email or password.");
      case "UserNotFoundException":
        return jsonError(401, "Invalid email or password.");
      case "InvalidPasswordException":
        return jsonError(400, awsErr.message ?? "Password does not meet requirements.");
      case "LimitExceededException":
      case "TooManyRequestsException":
        return jsonError(429, "Too many attempts. Please wait a moment and try again.");
    }
  }

  console.error("[API Error]", err);
  return jsonError(500, "Internal server error.");
}

export async function readJsonBody(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new HttpError(400, "Invalid JSON request body.");
  }
}
