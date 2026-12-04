import "server-only";
import { db } from "@/lib/db";

/**
 * Jednostavan rate limit sa fiksnim prozorom, u Postgresu (tabela RateLimit), bez dodatnih servisa.
 * Atomično: jedan INSERT … ON CONFLICT upit.
 * ZAJEDNIČKI FAJL (Faza 1).
 *
 * Primer:
 *   const rl = await rateLimit({ scope: "comment", identifier: ipHash, limit: 5, windowSec: 600 });
 *   if (!rl.ok) return { ok: false, error: "Previše pokušaja. Pokušajte ponovo kasnije." };
 */
export interface RateLimitOptions {
  /** Npr. "comment", "contact", "newsletter", "login", "view". */
  scope: string;
  /** Npr. ipHash, ili `${ipHash}:${postId}`. */
  identifier: string;
  limit: number;
  windowSec: number;
}

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  resetAt: Date;
}

export async function rateLimit({ scope, identifier, limit, windowSec }: RateLimitOptions): Promise<RateLimitResult> {
  const key = `${scope}:${identifier}`.slice(0, 200);
  const rows = await db.$queryRaw<{ count: number; resetAt: Date }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt")
    VALUES (${key}, 1, now() + make_interval(secs => ${windowSec}::int))
    ON CONFLICT ("key") DO UPDATE SET
      "count"   = CASE WHEN "RateLimit"."resetAt" <= now() THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" <= now() THEN EXCLUDED."resetAt" ELSE "RateLimit"."resetAt" END
    RETURNING "count", "resetAt"`;
  const row = rows[0]!;
  return { ok: row.count <= limit, remaining: Math.max(0, limit - row.count), resetAt: row.resetAt };
}

/** Briše istekle zapise (poziva se iz cron-a). */
export async function cleanupRateLimits(): Promise<number> {
  const res = await db.rateLimit.deleteMany({ where: { resetAt: { lt: new Date() } } });
  return res.count;
}
