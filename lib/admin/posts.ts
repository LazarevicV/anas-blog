/** Serverski helperi za čuvanje tekstova (admin). Pozivaoci MORAJU prethodno da pozovu requireAdmin(). */
import "server-only";
import { renderPostContent } from "@/components/editor/server";
import { db, type Prisma } from "@/lib/db";
import type { Locale, TiptapDoc } from "@/lib/types";
import { nextFreeSlug } from "./post-status";

/** Koliko AUTOSAVE revizija se čuva po tekstu. */
export const MAX_AUTOSAVE_REVISIONS = 20;

/** HTML, tekst, TOC i statistika se UVEK računaju na serveru iz Tiptap JSON-a. */
export function renderedFields(doc: TiptapDoc) {
  const r = renderPostContent(doc);
  return {
    content: doc as unknown as Prisma.InputJsonValue,
    contentHtml: r.html,
    contentText: r.text,
    toc: r.toc as unknown as Prisma.InputJsonValue,
    wordCount: r.wordCount,
    readingTimeMin: r.readingTimeMin,
  };
}

export async function isSlugTaken(slug: string, locale: Locale = "sr", excludeId?: string): Promise<boolean> {
  const row = await db.post.findFirst({
    where: { locale, slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
    select: { id: true },
  });
  return Boolean(row);
}

/** Prvi slobodan slug na osnovu `base` ("koselig", "koselig-2", …). */
export async function uniqueSlug(base: string, locale: Locale = "sr", excludeId?: string): Promise<string> {
  const root = base || "nacrt";
  const rows = await db.post.findMany({
    where: { locale, slug: { startsWith: root }, ...(excludeId ? { id: { not: excludeId } } : {}) },
    select: { slug: true },
  });
  return nextFreeSlug(root, new Set(rows.map((r) => r.slug)));
}

/** Zadržava samo postojeće id-jeve (kategorija, naslovna slika, tagovi) da FK ne bi pukao. */
export async function sanitizeRelations(input: {
  categoryId: string | null;
  coverImageId: string | null;
  tagIds: string[];
}) {
  const uniqueTagIds = [...new Set(input.tagIds)];
  const [category, cover, tags] = await Promise.all([
    input.categoryId ? db.category.findUnique({ where: { id: input.categoryId }, select: { id: true } }) : null,
    input.coverImageId ? db.mediaAsset.findUnique({ where: { id: input.coverImageId }, select: { id: true } }) : null,
    uniqueTagIds.length ? db.tag.findMany({ where: { id: { in: uniqueTagIds } }, select: { id: true } }) : [],
  ]);
  return {
    categoryId: category?.id ?? null,
    coverImageId: cover?.id ?? null,
    tagIds: uniqueTagIds.filter((id) => tags.some((t) => t.id === id)),
  };
}

export async function replacePostTags(tx: Prisma.TransactionClient, postId: string, tagIds: string[]) {
  await tx.postTag.deleteMany({ where: { postId, tagId: { notIn: tagIds } } });
  if (tagIds.length) {
    await tx.postTag.createMany({ data: tagIds.map((tagId) => ({ postId, tagId })), skipDuplicates: true });
  }
}

/** Briše najstarije AUTOSAVE revizije preko limita. */
export async function trimAutosaveRevisions(postId: string, keep = MAX_AUTOSAVE_REVISIONS) {
  const old = await db.postRevision.findMany({
    where: { postId, kind: "AUTOSAVE" },
    orderBy: { createdAt: "desc" },
    skip: keep,
    select: { id: true },
  });
  if (old.length) await db.postRevision.deleteMany({ where: { id: { in: old.map((r) => r.id) } } });
}

/** Najnovija AUTOSAVE revizija koja je novija od poslednjeg čuvanja teksta (nije primenjena). */
export async function getPendingRevision(post: { id: string; updatedAt: Date }) {
  return db.postRevision.findFirst({
    where: { postId: post.id, kind: "AUTOSAVE", createdAt: { gt: post.updatedAt } },
    orderBy: { createdAt: "desc" },
  });
}

export const ADMIN_POSTS_PAGE_SIZE = 20;

/** Admin lista tekstova: svi statusi, filter, pretraga po naslovu (bez obzira na dijakritike), paginacija. */
export async function listAdminPosts({
  status,
  q,
  page,
}: {
  status: "ALL" | "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED";
  q: string;
  page: number;
}) {
  const where: Prisma.PostWhereInput = {};
  if (status !== "ALL") where.status = status;
  if (q) {
    const pattern = `%${q.toLowerCase().replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    const rows = await db.$queryRaw<{ id: string }[]>`
      SELECT "id" FROM "Post" WHERE unaccent(lower("title")) LIKE unaccent(${pattern}) LIMIT 1000`;
    where.id = { in: rows.map((r) => r.id) };
  }
  const pageSize = ADMIN_POSTS_PAGE_SIZE;
  const [total, items, counts] = await Promise.all([
    db.post.count({ where }),
    db.post.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        publishedAt: true,
        updatedAt: true,
        viewCount: true,
        featured: true,
        category: { select: { name: true } },
        _count: { select: { comments: true } },
      },
    }),
    db.post.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const byStatus = Object.fromEntries(counts.map((c) => [c.status, c._count._all])) as Record<string, number>;
  return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)), byStatus };
}
