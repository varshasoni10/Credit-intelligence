import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(
    { ok: true as const, data },
    { status: 200, ...init },
  );
}

export function fail(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    { ok: false as const, error: message, details: details ?? null },
    { status },
  );
}

export function fromError(error: unknown) {
  if (error instanceof ZodError) {
    return fail("Invalid request", 422, error.flatten());
  }
  const message = error instanceof Error ? error.message : "Unexpected server error";
  return fail(message, 500);
}
