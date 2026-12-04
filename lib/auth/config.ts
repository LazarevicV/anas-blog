/**
 * Osnovna Auth.js konfiguracija bez provajdera i bez baze. Koristi je `proxy.ts` (samo provera JWT-a)
 * i `lib/auth/auth.ts` (puna konfiguracija sa Credentials provajderom).
 */
import type { NextAuthConfig } from "next-auth";
import { LOGIN_PATH } from "./redirect";

/** Trajanje sesije: 7 dana; JWT se osvežava najviše jednom dnevno. */
export const SESSION_MAX_AGE = 7 * 24 * 60 * 60;

export const authConfig = {
  trustHost: true,
  session: { strategy: "jwt", maxAge: SESSION_MAX_AGE, updateAge: 24 * 60 * 60 },
  jwt: { maxAge: SESSION_MAX_AGE },
  pages: { signIn: LOGIN_PATH, error: LOGIN_PATH },
  // Kolačići: httpOnly + SameSite=Lax uvek; Secure i prefiks __Secure- automatski na HTTPS-u.
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.pwv = (user as { pwv?: string }).pwv;
      }
      return token;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      (session.user as { pwv?: unknown }).pwv = token.pwv;
      return session;
    },
  },
  logger: {
    error(error) {
      // Pogrešna lozinka nije greška servera; ne zatrpavaj log.
      if (error.name === "CredentialsSignin") return;
      console.error(error);
    },
  },
} satisfies NextAuthConfig;
