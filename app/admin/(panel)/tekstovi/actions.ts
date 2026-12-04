"use server";

import { revalidateTag, updateTag } from "next/cache";
import { z } from "zod";
import { autosavePostSchema, quickTagSchema, savePostSchema } from "@/lib/admin/validation";
import { autosaveTargetsRevision, resolvePublishState } from "@/lib/admin/post-status";
import {
  isSlugTaken,
  renderedFields,
  replacePostTags,
  sanitizeRelations,
  trimAutosaveRevisions,
  uniqueSlug,
} from "@/lib/admin/posts";
import { requireAdmin } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/data";
import { db } from "@/lib/db";
import type { ActionResult, PostStatus, TagRef, TiptapDoc } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { idSchema, slugSchema, toFieldErrors } from "@/lib/validation/common";

const INVALID = "Proverite označena polja.";

function invalidatePublic(...slugs: (string | null | undefined)[]) {
  updateTag(CACHE_TAGS.posts);
  updateTag(CACHE_TAGS.categories);
  updateTag(CACHE_TAGS.tags);
  for (const s of new Set(slugs.filter(Boolean) as string[])) updateTag(CACHE_TAGS.post(s));
}

export interface AutosaveResult {
  id: string;
  slug: string;
  target: "post" | "revision";
  savedAt: string;
  /** Slug nije sačuvan (zauzet ili neispravan); ostalo jeste. */
  slugError?: string;
}

/**
 * Autosave. Novi tekst → pravi NACRT. NACRT/ARHIVA → menja Post direktno.
 * OBJAVLJEN/ZAKAZAN → upisuje PostRevision (AUTOSAVE); javna verzija se menja tek na „Ažuriraj".
 * Status se ovde nikad ne menja. Nema invalidacije keša: ništa javno se ne menja.
 */
export async function autosavePostAction(input: unknown): Promise<ActionResult<AutosaveResult>> {
  const session = await requireAdmin();
  const parsed = autosavePostSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: INVALID, fieldErrors: toFieldErrors(parsed.error) };
  const d = parsed.data;
  const doc = d.content as TiptapDoc;
  const relations = await sanitizeRelations(d);
  const requestedSlug = slugSchema.safeParse(d.slug);

  if (!d.id) {
    const base = requestedSlug.success ? requestedSlug.data : slugify(d.title) || "nacrt";
    const slug = await uniqueSlug(base);
    const post = await db.$transaction(async (tx) => {
      const p = await tx.post.create({
        data: {
          locale: "sr",
          slug,
          title: d.title,
          excerpt: d.excerpt,
          ...renderedFields(doc),
          status: "DRAFT",
          featured: d.featured,
          seoTitle: d.seoTitle,
          seoDescription: d.seoDescription,
          canonicalUrl: d.canonicalUrl,
          noIndex: d.noIndex,
          coverImageId: relations.coverImageId,
          categoryId: relations.categoryId,
          authorId: session.userId,
        },
        select: { id: true, slug: true, updatedAt: true },
      });
      await replacePostTags(tx, p.id, relations.tagIds);
      return p;
    });
    return { ok: true, data: { id: post.id, slug: post.slug, target: "post", savedAt: post.updatedAt.toISOString() } };
  }

  const post = await db.post.findUnique({ where: { id: d.id }, select: { id: true, slug: true, status: true, locale: true } });
  if (!post) return { ok: false, error: "Tekst ne postoji (možda je obrisan)." };

  if (autosaveTargetsRevision(post.status)) {
    const rev = await db.postRevision.create({
      data: { postId: post.id, kind: "AUTOSAVE", title: d.title, excerpt: d.excerpt, content: doc as object },
      select: { createdAt: true },
    });
    await trimAutosaveRevisions(post.id);
    return { ok: true, data: { id: post.id, slug: post.slug, target: "revision", savedAt: rev.createdAt.toISOString() } };
  }

  let slug = post.slug;
  let slugError: string | undefined;
  if (d.slug && d.slug !== post.slug) {
    if (!requestedSlug.success) slugError = requestedSlug.error.issues[0]?.message ?? "Neispravan slug.";
    else if (await isSlugTaken(requestedSlug.data, post.locale, post.id)) slugError = "Ovaj slug je već zauzet.";
    else slug = requestedSlug.data;
  }

  const updated = await db.$transaction(async (tx) => {
    const p = await tx.post.update({
      where: { id: post.id },
      data: {
        slug,
        title: d.title,
        excerpt: d.excerpt,
        ...renderedFields(doc),
        featured: d.featured,
        seoTitle: d.seoTitle,
        seoDescription: d.seoDescription,
        canonicalUrl: d.canonicalUrl,
        noIndex: d.noIndex,
        coverImageId: relations.coverImageId,
        categoryId: relations.categoryId,
      },
      select: { id: true, slug: true, updatedAt: true },
    });
    await replacePostTags(tx, p.id, relations.tagIds);
    return p;
  });
  return {
    ok: true,
    data: { id: updated.id, slug: updated.slug, target: "post", savedAt: updated.updatedAt.toISOString(), slugError },
  };
}

function saveMessage(before: PostStatus | null, after: PostStatus): string {
  if (after === "PUBLISHED") return before === "PUBLISHED" ? "Izmene su objavljene." : "Tekst je objavljen.";
  if (after === "SCHEDULED") return before === "SCHEDULED" ? "Izmene su sačuvane." : "Tekst je zakazan.";
  if (after === "ARCHIVED") return before === "ARCHIVED" ? "Sačuvano." : "Tekst je arhiviran.";
  return before && before !== "DRAFT" ? "Tekst je vraćen u nacrt." : "Nacrt je sačuvan.";
}

export interface SaveResult {
  id: string;
  slug: string;
  status: PostStatus;
  publishedAt: string | null;
  savedAt: string;
}

/** Puno čuvanje: validacija, status i datum objave, render sadržaja, tagovi, invalidacija keša. */
export async function savePostAction(input: unknown): Promise<ActionResult<SaveResult>> {
  const session = await requireAdmin();
  const parsed = savePostSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: INVALID, fieldErrors: toFieldErrors(parsed.error) };
  const d = parsed.data;

  const existing = d.id
    ? await db.post.findUnique({
        where: { id: d.id },
        select: { id: true, slug: true, publishedAt: true, locale: true, status: true },
      })
    : null;
  if (d.id && !existing) return { ok: false, error: "Tekst ne postoji (možda je obrisan)." };

  if (await isSlugTaken(d.slug, existing?.locale ?? "sr", existing?.id))
    return { ok: false, error: INVALID, fieldErrors: { slug: ["Ovaj slug je već zauzet."] } };

  const publish = resolvePublishState({
    status: d.status,
    scheduledAt: d.scheduledAt,
    currentPublishedAt: existing?.publishedAt ?? null,
  });
  if (!publish.ok) return { ok: false, error: publish.error, fieldErrors: { [publish.field]: [publish.error] } };

  const relations = await sanitizeRelations(d);
  const data = {
    slug: d.slug,
    title: d.title,
    excerpt: d.excerpt,
    ...renderedFields(d.content as TiptapDoc),
    status: publish.status,
    publishedAt: publish.publishedAt,
    featured: d.featured,
    seoTitle: d.seoTitle,
    seoDescription: d.seoDescription,
    canonicalUrl: d.canonicalUrl,
    noIndex: d.noIndex,
    coverImageId: relations.coverImageId,
    categoryId: relations.categoryId,
  };

  let saved;
  try {
    saved = await db.$transaction(async (tx) => {
      const p = existing
        ? await tx.post.update({ where: { id: existing.id }, data })
        : await tx.post.create({ data: { ...data, locale: "sr", authorId: session.userId } });
      await replacePostTags(tx, p.id, relations.tagIds);
      return p;
    });
  } catch (e) {
    if (e && typeof e === "object" && "code" in e && e.code === "P2002")
      return { ok: false, error: INVALID, fieldErrors: { slug: ["Ovaj slug je već zauzet."] } };
    throw e;
  }

  invalidatePublic(saved.slug, existing?.slug);
  return {
    ok: true,
    data: {
      id: saved.id,
      slug: saved.slug,
      status: saved.status,
      publishedAt: saved.publishedAt?.toISOString() ?? null,
      savedAt: saved.updatedAt.toISOString(),
    },
    message: saveMessage(existing?.status ?? null, saved.status),
  };
}

export async function deletePostAction(id: unknown): Promise<ActionResult> {
  await requireAdmin();
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) return { ok: false, error: "Neispravan zahtev." };
  const post = await db.post.findUnique({ where: { id: parsed.data }, select: { id: true, slug: true } });
  if (!post) return { ok: false, error: "Tekst je već obrisan." };
  await db.post.delete({ where: { id: post.id } });
  invalidatePublic(post.slug);
  updateTag(CACHE_TAGS.comments(post.id));
  return { ok: true, data: undefined, message: "Tekst je obrisan." };
}

const slugCheckSchema = z.object({ slug: z.string().max(200), excludeId: idSchema.optional() });

export async function checkSlugAction(input: unknown): Promise<ActionResult<{ available: boolean; error?: string }>> {
  await requireAdmin();
  const parsed = slugCheckSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Neispravan zahtev." };
  const slug = slugSchema.safeParse(parsed.data.slug);
  if (!slug.success)
    return { ok: true, data: { available: false, error: slug.error.issues[0]?.message ?? "Neispravan slug." } };
  const taken = await isSlugTaken(slug.data, "sr", parsed.data.excludeId);
  return { ok: true, data: { available: !taken, error: taken ? "Ovaj slug je već zauzet." : undefined } };
}

/** Odbacuje nepublikovane AUTOSAVE revizije (novije od poslednjeg čuvanja teksta). */
export async function discardRevisionsAction(postId: unknown): Promise<ActionResult> {
  await requireAdmin();
  const parsed = idSchema.safeParse(postId);
  if (!parsed.success) return { ok: false, error: "Neispravan zahtev." };
  const post = await db.post.findUnique({ where: { id: parsed.data }, select: { id: true, updatedAt: true } });
  if (!post) return { ok: false, error: "Tekst ne postoji." };
  await db.postRevision.deleteMany({ where: { postId: post.id, kind: "AUTOSAVE", createdAt: { gt: post.updatedAt } } });
  return { ok: true, data: undefined };
}

/** Novi tag „na licu mesta" iz forme teksta (ili postojeći sa istim slug-om). */
export async function createTagQuickAction(input: unknown): Promise<ActionResult<TagRef>> {
  await requireAdmin();
  const parsed = quickTagSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Neispravan naziv." };
  const slug = slugify(parsed.data.name, 100);
  if (!slug) return { ok: false, error: "Naziv mora sadržati bar jedno slovo ili broj." };
  const tag = await db.tag.upsert({
    where: { slug },
    update: {},
    create: { name: parsed.data.name, slug },
    select: { id: true, name: true, slug: true },
  });
  // Bez updateTag: ne treba osvežavati otvorenu formu; prazni tagovi se ionako ne prikazuju javno.
  revalidateTag(CACHE_TAGS.tags, "max");
  return { ok: true, data: tag };
}
