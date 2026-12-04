import "server-only";
import type { ZodError } from "zod";
import type { ActionResult } from "@/lib/types";
import { toFieldErrors } from "@/lib/validation/common";

export function fail(error: string, fieldErrors?: Record<string, string[] | undefined>): ActionResult<never> {
  return { ok: false, error, fieldErrors };
}

export function failValidation(error: ZodError): ActionResult<never> {
  const fieldErrors = toFieldErrors(error);
  const first = Object.values(fieldErrors)[0]?.[0] ?? "Proverite uneta polja.";
  return { ok: false, error: first, fieldErrors };
}

/** Čita string polje iz FormData (null/File → ""). */
export function str(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}
