/**
 * Heširanje lozinki (argon2id, podrazumevani OWASP parametri @node-rs/argon2: 19 MiB, t=2, p=1).
 * Bez `server-only`: koristi ga i `scripts/create-admin.ts` (tsx).
 */
import { createHash } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";

export const MIN_PASSWORD_LENGTH = 12;
export const MAX_PASSWORD_LENGTH = 256;

/**
 * Važeći argon2id hash nasumične lozinke. Verifikuje se kad korisnik ne postoji,
 * da odgovor traje isto kao za postojećeg korisnika (zaštita od timing napada / enumeracije naloga).
 */
const DUMMY_HASH =
  "$argon2id$v=19$m=19456,t=2,p=1$I+zg60P1BTk9DeTRYfHzMg$MDxCPjHDLnlQUbfMvX1jVzUMefB71dPpHcEfNKWnUHM";

export function hashPassword(password: string): Promise<string> {
  return hash(password);
}

/** Uvek radi jednu argon2 verifikaciju (i kad hash ne postoji). */
export async function verifyPassword(passwordHash: string | null | undefined, password: string): Promise<boolean> {
  try {
    const ok = await verify(passwordHash ?? DUMMY_HASH, password);
    return Boolean(passwordHash) && ok;
  } catch {
    return false;
  }
}

/**
 * Kratak otisak password hash-a koji se upisuje u JWT. Kad se lozinka promeni
 * (`pnpm admin:create`), otisak se ne poklapa i sve postojeće sesije postaju nevažeće.
 */
export function passwordFingerprint(passwordHash: string | null | undefined): string {
  return createHash("sha256")
    .update(passwordHash ?? "")
    .digest("hex")
    .slice(0, 16);
}

export function validateNewPassword(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) return `Lozinka mora imati najmanje ${MIN_PASSWORD_LENGTH} karaktera.`;
  if (password.length > MAX_PASSWORD_LENGTH) return `Lozinka može imati najviše ${MAX_PASSWORD_LENGTH} karaktera.`;
  if (password.trim().length !== password.length) return "Lozinka ne sme počinjati ni završavati se razmakom.";
  return null;
}
