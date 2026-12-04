import type { Prisma } from "@/lib/generated/prisma/client";
import type { CoverImage, PostSummary, TocItem } from "@/lib/types";

export const postSummarySelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  publishedAt: true,
  readingTimeMin: true,
  featured: true,
  coverImage: { select: { url: true, alt: true, width: true, height: true, blurDataUrl: true } },
  category: { select: { id: true, name: true, slug: true } },
  tags: { select: { tag: { select: { id: true, name: true, slug: true } } }, orderBy: { tag: { name: "asc" } } },
} satisfies Prisma.PostSelect;

type SummaryRow = Prisma.PostGetPayload<{ select: typeof postSummarySelect }>;

export function toCover(c: SummaryRow["coverImage"]): CoverImage | null {
  return c ? { url: c.url, alt: c.alt, width: c.width, height: c.height, blurDataUrl: c.blurDataUrl } : null;
}

export function toPostSummary(p: SummaryRow): PostSummary {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    // publishedAt je uvek postavljen za javne tekstove (publishedPostWhere filtrira null)
    publishedAt: p.publishedAt ?? new Date(0),
    readingTimeMin: p.readingTimeMin,
    featured: p.featured,
    coverImage: toCover(p.coverImage),
    category: p.category,
    tags: p.tags.map((t) => t.tag),
  };
}

export function toToc(json: Prisma.JsonValue): TocItem[] {
  return Array.isArray(json) ? (json as unknown as TocItem[]) : [];
}
