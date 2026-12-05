import { NextResponse, type NextRequest } from "next/server";
import { SITE_SEARCH_MAX_LENGTH, SITE_SEARCH_MIN_LENGTH, searchSite } from "@/lib/data";
import { rateLimit } from "@/lib/rate-limit";
import { getIpHash } from "@/lib/request";
import type { SiteSearchResults } from "@/lib/types";

/**
 * Brza pretraga za Cmd+K paletu: GET /api/search?q=…
 * Vraća najviše nekoliko tekstova i reči. Rezultati su keširani po upitu (searchSite), a broj
 * zahteva po (heširanoj) IP adresi ograničen da paleta ne bi mogla da se zloupotrebi.
 */
const EMPTY: SiteSearchResults = { posts: [], words: [] };

function json(body: SiteSearchResults | { error: string }, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim();
  if (q.length < SITE_SEARCH_MIN_LENGTH) return json(EMPTY);
  if (q.length > SITE_SEARCH_MAX_LENGTH) return json({ error: "Upit je predugačak." }, 400);

  const rl = await rateLimit({ scope: "search", identifier: await getIpHash(), limit: 90, windowSec: 60 });
  if (!rl.ok) return json({ error: "Previše pretraga u kratkom roku." }, 429);

  try {
    return json(await searchSite(q));
  } catch (err) {
    console.error("[search] pretraga nije uspela:", err);
    return json({ error: "Pretraga nije uspela." }, 500);
  }
}
