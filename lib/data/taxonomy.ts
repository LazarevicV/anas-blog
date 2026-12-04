import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import type { CategoryWithCount, TagWithCount } from "@/lib/types";
import { CACHE_TAGS } from "./cache-tags";
import { publishedPostWhere } from "./visibility";

/** Kategorije sa brojem JAVNIH tekstova, po sortOrder pa nazivu. */
export async function getCategories(): Promise<CategoryWithCount[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.categories, CACHE_TAGS.posts);

  const rows = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      _count: { select: { posts: { where: publishedPostWhere() } } },
    },
  });
  return rows.map(({ _count, ...c }) => ({ ...c, postCount: _count.posts }));
}

export async function getCategoryBySlug(slug: string): Promise<CategoryWithCount | null> {
  const all = await getCategories();
  return all.find((c) => c.slug === slug) ?? null;
}

/** Tagovi sa brojem JAVNIH tekstova (samo oni koji imaju bar jedan, osim ako includeEmpty). */
export async function getTags(includeEmpty = false): Promise<TagWithCount[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.tags, CACHE_TAGS.posts);

  const rows = await db.tag.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      _count: { select: { posts: { where: { post: publishedPostWhere() } } } },
    },
  });
  return rows
    .map(({ _count, ...t }) => ({ ...t, postCount: _count.posts }))
    .filter((t) => includeEmpty || t.postCount > 0);
}

export async function getTagBySlug(slug: string): Promise<TagWithCount | null> {
  const all = await getTags(true);
  return all.find((t) => t.slug === slug) ?? null;
}
