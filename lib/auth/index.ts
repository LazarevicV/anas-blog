/**
 * UGOVOR za autentifikaciju. Implementira podagent 3 (Admin i auth) i sme da menja ovaj folder.
 * Potpisi ispod su FIKSNI: koriste ih podagenti 1 i 4.
 *
 * STUB (Faza 1): fail-closed. Niko nije prijavljen, sve admin strane preusmeravaju na prijavu.
 */
import "server-only";
import { redirect } from "next/navigation";

export interface AdminSession {
  userId: string;
  email: string;
  name: string | null;
}

/** Trenutna admin sesija ili null. Čita cookies → pozivati u dinamičkom delu (unutar <Suspense>). */
export async function getAdminSession(): Promise<AdminSession | null> {
  return null;
}

/**
 * Za admin strane i SVAKU admin server akciju: vraća sesiju ili preusmerava na /admin/prijava.
 * Route handleri umesto toga koriste getAdminSession() i vraćaju 401.
 */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/prijava");
  return session;
}
