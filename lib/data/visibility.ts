import type { Prisma } from "@/lib/generated/prisma/client";
import type { Locale } from "@/lib/types";

/**
 * JEDINI izvor istine za „javno vidljiv tekst". Koriste ga sve javne strane, sitemap, RSS i OG slike.
 * Zakazan tekst (SCHEDULED) postaje vidljiv čim publishedAt prođe, bez čekanja na cron.
 */
export function publishedPostWhere(now: Date = new Date(), locale: Locale = "sr"): Prisma.PostWhereInput {
  return {
    locale,
    status: { in: ["PUBLISHED", "SCHEDULED"] },
    publishedAt: { lte: now },
  };
}

export function isPostPublic(post: { status: string; publishedAt: Date | null }, now: Date = new Date()): boolean {
  return (
    (post.status === "PUBLISHED" || post.status === "SCHEDULED") &&
    post.publishedAt !== null &&
    post.publishedAt.getTime() <= now.getTime()
  );
}
