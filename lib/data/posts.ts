import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db, Prisma } from "@/lib/db";
import { siteConfig } from "@/lib/site-config";
import type { Paginated, PostDetail, PostFeedItem, PostListParams, PostSummary } from "@/lib/types";
import { CACHE_TAGS } from "./cache-tags";
import { postSummarySelect, toCover, toPostSummary, toToc } from "./mappers";
import { publishedPostWhere } from "./visibility";

/**
 * Javni upiti za tekstove. Svi koriste publishedPostWhere() i "use cache" sa profilom "minutes"
 * (revalidacija ~1 min), pa zakazani tekstovi postaju vidljivi bez cron-a.
 */

const MAX_PAGE_SIZE = 50;

/** Lista objavljenih tekstova: paginacija, kategorija, tag, pretraga. */
export async function listPosts(params: PostListParams = {}): Promise<Paginated<PostSummary>> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.posts);

  const pageSize = Math.min(Math.max(1, params.pageSize ?? siteConfig.postsPerPage), MAX_PAGE_SIZE);
  const page = Math.max(1, Math.floor(params.page ?? 1));

  const where: Prisma.PostWhereInput = { ...publishedPostWhere() };
  if (params.category) where.category = { slug: params.category };
  if (params.tag) where.tags = { some: { tag: { slug: params.tag } } };

  const q = params.q?.trim();
  if (q) {
    const ids = await searchPostIds(q);
    where.id = { in: ids };
  }

  const [total, rows] = await Promise.all([
    db.post.count({ where }),
    db.post.findMany({
      where,
      select: postSummarySelect,
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    items: rows.map(toPostSummary),
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

/**
 * Pretraga bez obzira na velika/mala slova i dijakritike (unaccent): „kosel" nalazi „koselig",
 * „sto" nalazi „støtte", „cevapi" nalazi „ćevapi". Svaka reč upita mora da se pojavi.
 */
async function searchPostIds(q: string): Promise<string[]> {
  const terms = q
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.replace(/[\\%_]/g, (c) => `\\${c}`))
    .filter((t) => t.length > 0)
    .slice(0, 8);
  if (terms.length === 0) return [];

  const conditions = terms.map(
    (t) =>
      Prisma.sql`unaccent(lower("title" || ' ' || "excerpt" || ' ' || "contentText")) LIKE '%' || unaccent(${t}) || '%'`,
  );
  const rows = await db.$queryRaw<{ id: string }[]>`
    SELECT "id" FROM "Post" WHERE ${Prisma.join(conditions, " AND ")} LIMIT 500`;
  return rows.map((r) => r.id);
}

/** Pun tekst po slug-u; null ako ne postoji ili nije javno vidljiv. */
export async function getPostBySlug(slug: string): Promise<PostDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.posts, CACHE_TAGS.post(slug));

  const p = await db.post.findFirst({
    where: { ...publishedPostWhere(), slug },
    select: {
      ...postSummarySelect,
      contentHtml: true,
      toc: true,
      wordCount: true,
      updatedAt: true,
      seoTitle: true,
      seoDescription: true,
      canonicalUrl: true,
      noIndex: true,
      author: { select: { name: true } },
    },
  });
  if (!p) return null;
  return {
    ...toPostSummary(p),
    contentHtml: p.contentHtml,
    toc: toToc(p.toc),
    wordCount: p.wordCount,
    updatedAt: p.updatedAt,
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    canonicalUrl: p.canonicalUrl,
    noIndex: p.noIndex,
    author: { name: p.author.name },
  };
}

/** Izdvojeni tekstovi (featured), najnoviji prvi. */
export async function getFeaturedPosts(limit = 3): Promise<PostSummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.posts);

  const rows = await db.post.findMany({
    where: { ...publishedPostWhere(), featured: true },
    select: postSummarySelect,
    orderBy: { publishedAt: "desc" },
    take: limit,
  });
  return rows.map(toPostSummary);
}

/** Najnoviji tekstovi, opciono bez navedenih id-jeva (npr. bez izdvojenih). */
export async function getLatestPosts(limit = 6, excludeIds: string[] = []): Promise<PostSummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.posts);

  const rows = await db.post.findMany({
    where: { ...publishedPostWhere(), id: { notIn: excludeIds } },
    select: postSummarySelect,
    orderBy: { publishedAt: "desc" },
    take: limit,
  });
  return rows.map(toPostSummary);
}

/**
 * Povezani tekstovi: prvo po broju zajedničkih tagova, pa ista kategorija, pa najnoviji.
 * Uvek vraća do `limit` tekstova (dopunjava najnovijim).
 */
export async function getRelatedPosts(postId: string, limit = 3): Promise<PostSummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.posts);

  const source = await db.post.findUnique({
    where: { id: postId },
    select: { categoryId: true, tags: { select: { tagId: true } } },
  });
  if (!source) return [];
  const tagIds = source.tags.map((t) => t.tagId);

  const candidates = await db.post.findMany({
    where: {
      ...publishedPostWhere(),
      id: { not: postId },
      OR: [
        ...(tagIds.length ? [{ tags: { some: { tagId: { in: tagIds } } } }] : []),
        ...(source.categoryId ? [{ categoryId: source.categoryId }] : []),
      ],
    },
    select: {
      ...postSummarySelect,
      categoryId: true,
      tags: { select: { tagId: true, tag: { select: { id: true, name: true, slug: true } } } },
    },
    orderBy: { publishedAt: "desc" },
    take: 30,
  });

  const scored = candidates
    .map((c) => ({
      c,
      score:
        c.tags.filter((t) => tagIds.includes(t.tagId)).length * 2 +
        (source.categoryId && c.categoryId === source.categoryId ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score || (b.c.publishedAt?.getTime() ?? 0) - (a.c.publishedAt?.getTime() ?? 0))
    .slice(0, limit)
    .map(({ c }) => toPostSummary(c));

  if (scored.length < limit) {
    const fill = await db.post.findMany({
      where: { ...publishedPostWhere(), id: { notIn: [postId, ...scored.map((s) => s.id)] } },
      select: postSummarySelect,
      orderBy: { publishedAt: "desc" },
      take: limit - scored.length,
    });
    scored.push(...fill.map(toPostSummary));
  }
  return scored;
}

/** Svi javni tekstovi za sitemap, RSS i generateStaticParams (najnoviji prvi). */
export async function listPublishedPostsForFeed(limit?: number): Promise<PostFeedItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.posts);

  const rows = await db.post.findMany({
    where: publishedPostWhere(),
    select: {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      contentHtml: true,
      publishedAt: true,
      updatedAt: true,
      category: { select: { id: true, name: true, slug: true } },
      coverImage: { select: { url: true, alt: true, width: true, height: true, blurDataUrl: true } },
    },
    orderBy: { publishedAt: "desc" },
    take: limit,
  });
  return rows.map((r) => ({ ...r, publishedAt: r.publishedAt ?? new Date(0), coverImage: toCover(r.coverImage) }));
}

/** Samo slug-ovi javnih tekstova (generateStaticParams). */
export async function listPublishedSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.posts);

  const rows = await db.post.findMany({ where: publishedPostWhere(), select: { slug: true } });
  return rows.map((r) => r.slug);
}
