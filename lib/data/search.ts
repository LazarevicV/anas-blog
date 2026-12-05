import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db, Prisma } from "@/lib/db";
import { dateKeyToDbDate, todayInBelgrade } from "@/lib/time";
import type { SearchWordHit, SiteSearchResults } from "@/lib/types";
import { CACHE_TAGS } from "./cache-tags";
import { listPosts } from "./posts";
import { getWordOfToday } from "./words";

export const SITE_SEARCH_MIN_LENGTH = 2;
export const SITE_SEARCH_MAX_LENGTH = 100;
const POST_LIMIT = 6;
const WORD_LIMIT = 5;

/** Reči upita za LIKE (escapovani %, _ i \), najviše 8. */
function searchTerms(q: string): string[] {
  return q
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.replace(/[\\%_]/g, (c) => `\\${c}`))
    .filter((t) => t.length > 0)
    .slice(0, 8);
}

/**
 * Brza pretraga za Cmd+K: objavljeni tekstovi i reči iz Reči dana.
 * Reči su samo današnja i one čiji je dan prošao (buduće i reči u rotaciji se ne otkrivaju).
 * Kao i pretraga bloga: bez razlike u velikim/malim slovima i dijakriticima (unaccent).
 */
export async function searchSite(query: string): Promise<SiteSearchResults> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.posts, CACHE_TAGS.words);

  const q = query.trim().slice(0, SITE_SEARCH_MAX_LENGTH);
  const terms = searchTerms(q);
  if (q.length < SITE_SEARCH_MIN_LENGTH || terms.length === 0) return { posts: [], words: [] };

  const [postPage, words] = await Promise.all([listPosts({ q, pageSize: POST_LIMIT }), searchWords(terms)]);

  return {
    posts: postPage.items.map((p) => ({
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      category: p.category?.name ?? null,
      publishedAt: p.publishedAt.toISOString(),
    })),
    words,
  };
}

async function searchWords(terms: string[]): Promise<SearchWordHit[]> {
  const today = await getWordOfToday();
  const todayDb = dateKeyToDbDate(todayInBelgrade());

  const conditions = terms.map(
    (t) =>
      Prisma.sql`unaccent(lower("word" || ' ' || "translation" || ' ' || coalesce("exampleNo", '') || ' ' || coalesce("exampleSr", ''))) LIKE '%' || unaccent(${t}) || '%'`,
  );
  const visible = today
    ? Prisma.sql`("featuredOn" <= ${todayDb} OR "id" = ${today.id})`
    : Prisma.sql`"featuredOn" <= ${todayDb}`;

  // Poklapanje u samoj reči ide ispred poklapanja u prevodu/primeru.
  const first = terms[0]!;
  const rows = await db.$queryRaw<
    {
      id: string;
      word: string;
      translation: string;
      pronunciation: string | null;
      partOfSpeech: string | null;
      gender: string | null;
    }[]
  >`
    SELECT "id", "word", "translation", "pronunciation", "partOfSpeech", "gender"
    FROM "WordOfTheDay"
    WHERE ${visible} AND ${Prisma.join(conditions, " AND ")}
    ORDER BY
      (unaccent(lower("word")) LIKE unaccent(${first}) || '%') DESC,
      "featuredOn" DESC NULLS FIRST
    LIMIT ${WORD_LIMIT}`;

  return rows.map((r) => ({ ...r, isToday: r.id === today?.id }));
}
