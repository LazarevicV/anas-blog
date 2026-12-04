/** Puna Auth.js konfiguracija: Credentials (email + lozinka), argon2, rate limit, JWT sesija. */
import "server-only";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { hashIp } from "@/lib/request";
import { emailSchema } from "@/lib/validation/common";
import { authConfig } from "./config";
import { MAX_PASSWORD_LENGTH, passwordFingerprint, verifyPassword } from "./password";

/** Rate limit prijave: 5 pokušaja / 15 min, posebno po IP-u (hash) i po email-u. */
export const LOGIN_LIMIT = 5;
export const LOGIN_WINDOW_SEC = 15 * 60;

export class RateLimitedSignin extends CredentialsSignin {
  code = "rate_limited";
}

const credentialsSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(MAX_PASSWORD_LENGTH),
});

function clientIpFrom(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: { type: "email" }, password: { type: "password" } },
      async authorize(raw, request) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const ipHash = hashIp(clientIpFrom(request));
        const [byIp, byEmail] = await Promise.all([
          rateLimit({ scope: "login-ip", identifier: ipHash, limit: LOGIN_LIMIT, windowSec: LOGIN_WINDOW_SEC }),
          rateLimit({ scope: "login-email", identifier: email, limit: LOGIN_LIMIT, windowSec: LOGIN_WINDOW_SEC }),
        ]);
        if (!byIp.ok || !byEmail.ok) throw new RateLimitedSignin();

        const user = await db.user.findUnique({
          where: { email },
          select: { id: true, email: true, name: true, role: true, passwordHash: true },
        });
        // verifyPassword uvek radi argon2 (dummy hash kad korisnik ne postoji) → isto vreme odgovora.
        const ok = await verifyPassword(user?.passwordHash, password);
        if (!user || !ok || user.role !== "ADMIN") return null;

        return { id: user.id, email: user.email, name: user.name, pwv: passwordFingerprint(user.passwordHash) };
      },
    }),
  ],
});
