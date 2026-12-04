import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { publishedPostWhere } from "@/lib/data";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { getIpHash, isBotUserAgent } from "@/lib/request";
import { idSchema } from "@/lib/validation/common";

/**
 * Brojač pregleda teksta. Poziva ga klijent (ViewTracker) jednom po učitavanju teksta.
 * Ne broji: botove (User-Agent), prijavljenu administratorku, ponovljen pregled sa iste
 * (heširane) IP adrese za isti tekst u roku od 6 h, i tekstove koji nisu javno vidljivi.
 * Namerno bez revalidacije keša: viewCount se ne prikazuje javno.
 */
const bodySchema = z.object({ postId: idSchema });
const MAX_BODY = 512;
const VIEW_WINDOW_SEC = 6 * 60 * 60;

function result(counted: boolean, status = 200) {
  return NextResponse.json({ counted }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  if (isBotUserAgent(request.headers.get("user-agent"))) return result(false);

  // Samo zahtevi sa ovog sajta (browser uvek šalje Origin uz sendBeacon/fetch POST)
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== request.headers.get("host")) return result(false, 403);
    } catch {
      return result(false, 400);
    }
  }

  const text = await request.text();
  if (text.length === 0 || text.length > MAX_BODY) return result(false, 400);
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return result(false, 400);
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) return result(false, 400);
  const { postId } = parsed.data;

  if (await getAdminSession()) return result(false);

  // Samo javno vidljiv tekst (i tek onda trošimo zapis u RateLimit tabeli)
  const post = await db.post.findFirst({ where: { ...publishedPostWhere(), id: postId }, select: { id: true } });
  if (!post) return result(false, 404);

  const ipHash = await getIpHash();
  const rl = await rateLimit({ scope: "view", identifier: `${ipHash}:${postId}`, limit: 1, windowSec: VIEW_WINDOW_SEC });
  if (!rl.ok) return result(false);

  // Sirovi UPDATE: Prisma update bi pomerio @updatedAt (a on je „dateModified" teksta za SEO)
  await db.$executeRaw`UPDATE "Post" SET "viewCount" = "viewCount" + 1 WHERE "id" = ${postId}`;
  return result(true);
}
