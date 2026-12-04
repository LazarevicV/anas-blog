/** Podaci za formu teksta (server). Pozivalac MORA prethodno da pozove requireAdmin(). */
import "server-only";
import { db } from "@/lib/db";
import { toBelgradeLocalInput } from "@/lib/time";
import type { TiptapDoc } from "@/lib/types";
import type { PostFormInitial } from "./post-form-types";
import { canAutoSlug } from "./post-status";
import { getPendingRevision } from "./posts";

export async function loadTaxonomyOptions() {
  const [categories, tags] = await Promise.all([
    db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
    db.tag.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, slug: true } }),
  ]);
  return { categories, tags };
}

export function emptyPostInitial(): PostFormInitial {
  return {
    id: null,
    dbStatus: "DRAFT",
    publishedAt: null,
    autoSlug: true,
    content: null,
    updatedAt: null,
    pendingRevisionAt: null,
    values: {
      title: "",
      slug: "",
      excerpt: "",
      cover: null,
      categoryId: null,
      tags: [],
      seoTitle: "",
      seoDescription: "",
      canonicalUrl: "",
      noIndex: false,
      featured: false,
      status: "DRAFT",
      scheduledAt: "",
    },
  };
}

/** Tekst za izmenu; ako postoji nepublikovana AUTOSAVE revizija, njen naslov/opis/sadržaj se učitavaju. */
export async function loadPostInitial(id: string): Promise<PostFormInitial | null> {
  const post = await db.post.findUnique({
    where: { id },
    include: {
      coverImage: { select: { id: true, url: true, alt: true, width: true, height: true, blurDataUrl: true } },
      tags: { select: { tag: { select: { id: true, name: true, slug: true } } }, orderBy: { tag: { name: "asc" } } },
    },
  });
  if (!post) return null;
  const revision = await getPendingRevision(post);
  return {
    id: post.id,
    dbStatus: post.status,
    publishedAt: post.publishedAt?.toISOString() ?? null,
    autoSlug: canAutoSlug(post),
    content: (revision?.content ?? post.content) as unknown as TiptapDoc,
    updatedAt: post.updatedAt.toISOString(),
    pendingRevisionAt: revision?.createdAt.toISOString() ?? null,
    values: {
      title: revision?.title ?? post.title,
      slug: post.slug,
      excerpt: revision?.excerpt ?? post.excerpt,
      cover: post.coverImage,
      categoryId: post.categoryId,
      tags: post.tags.map((t) => t.tag),
      seoTitle: post.seoTitle ?? "",
      seoDescription: post.seoDescription ?? "",
      canonicalUrl: post.canonicalUrl ?? "",
      noIndex: post.noIndex,
      featured: post.featured,
      status: post.status,
      scheduledAt: post.status === "SCHEDULED" && post.publishedAt ? toBelgradeLocalInput(post.publishedAt) : "",
    },
  };
}
