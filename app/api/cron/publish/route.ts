/**
 * Dnevni cron (Vercel): zakazani tekstovi kojima je došlo vreme prelaze u PUBLISHED,
 * istekli rate-limit zapisi se brišu. Zaštita: `Authorization: Bearer ${CRON_SECRET}`.
 * Tekstovi su ionako javni čim im prođe `publishedAt` (filter u lib/data/visibility.ts);
 * cron samo usklađuje status u adminu.
 */
import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/data";
import { db } from "@/lib/db";
import { cleanupRateLimits } from "@/lib/rate-limit";

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function GET(request: Request) {
  if (!authorized(request)) return Response.json({ error: "Neovlašćen pristup." }, { status: 401 });

  const now = new Date();
  const due = await db.post.findMany({
    where: { status: "SCHEDULED", publishedAt: { lte: now } },
    select: { id: true, slug: true },
  });
  if (due.length > 0) {
    await db.post.updateMany({ where: { id: { in: due.map((p) => p.id) }, status: "SCHEDULED" }, data: { status: "PUBLISHED" } });
    revalidateTag(CACHE_TAGS.posts, "max");
    for (const p of due) revalidateTag(CACHE_TAGS.post(p.slug), "max");
  }
  const cleaned = await cleanupRateLimits();

  return Response.json({ published: due.length, rateLimitsCleaned: cleaned });
}
