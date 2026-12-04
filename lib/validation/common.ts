import { z } from "zod";

/**
 * Zajednički zod primitivi. Šeme za konkretne forme drži svaki podagent u svom folderu
 * (lib/admin/…, lib/community/…). ZAJEDNIČKI FAJL (Faza 1).
 */
export const emailSchema = z.string().trim().toLowerCase().max(254).email("Unesite ispravnu email adresu.");

export const slugSchema = z
  .string()
  .trim()
  .min(1, "Slug je obavezan.")
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug sme da sadrži samo mala slova, brojeve i crtice.");

export const nameSchema = z.string().trim().min(2, "Ime je prekratko.").max(80, "Ime je predugačko.");

export const idSchema = z.string().trim().min(1).max(40);

/** Honeypot polje: mora ostati prazno (botovi ga popune). */
export const honeypotSchema = z.string().max(0).optional().or(z.literal(""));

/** Pretvara ZodError u fieldErrors za ActionResult. */
export function toFieldErrors(error: z.ZodError): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    (out[key] ??= []).push(issue.message);
  }
  return out;
}
