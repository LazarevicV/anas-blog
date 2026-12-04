/**
 * UGOVOR za autentifikaciju (podagent 3). Potpisi `getAdminSession()` i `requireAdmin()` su FIKSNI.
 */
import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { db } from "@/lib/db";
import { auth } from "./auth";
import { passwordFingerprint } from "./password";
import { LOGIN_PATH } from "./redirect";

export interface AdminSession {
  userId: string;
  email: string;
  name: string | null;
}

/**
 * Trenutna admin sesija ili null. Čita kolačiće → pozivati u dinamičkom delu (unutar <Suspense>).
 * Pored važećeg JWT-a proverava i da korisnik i dalje postoji, da ima ulogu ADMIN
 * i da mu lozinka nije promenjena posle prijave. Rezultat se deli unutar jednog zahteva (React cache).
 */
export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  // Sesija se čita samo pri stvarnom zahtevu (Auth.js interno koristi crypto/headers).
  await connection();
  let session;
  try {
    session = await auth();
  } catch {
    return null;
  }
  const user = session?.user as { id?: string; pwv?: string } | undefined;
  if (!user?.id) return null;

  const row = await db.user.findUnique({
    where: { id: user.id },
    select: { id: true, email: true, name: true, role: true, passwordHash: true },
  });
  if (!row || row.role !== "ADMIN" || !row.passwordHash) return null;
  if (user.pwv !== passwordFingerprint(row.passwordHash)) return null;
  return { userId: row.id, email: row.email, name: row.name };
});

/**
 * Za admin strane i SVAKU admin server akciju: vraća sesiju ili preusmerava na /admin/prijava.
 * Route handleri umesto toga koriste getAdminSession() i vraćaju 401.
 */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect(LOGIN_PATH);
  return session;
}
