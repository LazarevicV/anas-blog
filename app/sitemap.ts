import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS, getCategories, getTags, listPublishedPostsForFeed } from "@/lib/data";
import { categoryPath, postPath, STATIC_SITEMAP_PATHS, tagPath } from "@/lib/community/seo-routes";
import { absoluteUrl } from "@/lib/utils";

/**
 * Sitemap: statične strane, svi javni tekstovi, kategorije i tagovi koji imaju tekstove.
 * Tekstovi dolaze iz lib/data (isti filter publishedPostWhere), pa zakazani tekstovi nisu u njemu pre vremena.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.posts);

  const [posts, categories, tags] = await Promise.all([listPublishedPostsForFeed(), getCategories(), getTags()]);
  const newest = posts[0]?.updatedAt;

  return [
    ...STATIC_SITEMAP_PATHS.map((path) => ({
      url: absoluteUrl(path),
      lastModified: path === "/" || path === "/blog" ? newest : undefined,
      changeFrequency: path === "/" || path === "/blog" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "/" ? 1 : path === "/blog" ? 0.9 : 0.5,
    })),
    ...posts.map((p) => ({
      url: absoluteUrl(postPath(p.slug)),
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...categories
      .filter((c) => c.postCount > 0)
      .map((c) => ({ url: absoluteUrl(categoryPath(c.slug)), changeFrequency: "weekly" as const, priority: 0.6 })),
    ...tags
      .filter((t) => t.postCount > 0)
      .map((t) => ({ url: absoluteUrl(tagPath(t.slug)), changeFrequency: "weekly" as const, priority: 0.4 })),
  ];
}
