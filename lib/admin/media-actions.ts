"use server";

/** Server akcije medijske biblioteke (strana /admin/mediji i MediaPicker dijalog). */
import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/data";
import { db } from "@/lib/db";
import { deleteStoredFiles, isStorageConfigured, STORAGE_NOT_CONFIGURED } from "@/lib/storage";
import type { ActionResult, Paginated } from "@/lib/types";
import { idSchema, toFieldErrors } from "@/lib/validation/common";
import type { MediaListItem } from "./media-types";
import { mediaSelect, queryMedia, toMediaItem } from "./media";
import { mediaListQuerySchema, mediaUpdateSchema } from "./validation";

/** Lista slika (najnovije prve), pretraga po alt tekstu, potpisu i URL-u. Koriste je i strana i picker. */
export async function listMediaAction(input: unknown): Promise<ActionResult<Paginated<MediaListItem>>> {
  await requireAdmin();
  const { q, page, pageSize } = mediaListQuerySchema.parse(input ?? {});
  return { ok: true, data: await queryMedia({ q, page, pageSize }) };
}

export async function updateMediaAction(input: unknown): Promise<ActionResult<MediaListItem>> {
  await requireAdmin();
  const parsed = mediaUpdateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Proverite polja.", fieldErrors: toFieldErrors(parsed.error) };
  const { id, alt, caption } = parsed.data;
  const exists = await db.mediaAsset.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return { ok: false, error: "Slika ne postoji." };
  const row = await db.mediaAsset.update({ where: { id }, data: { alt, caption }, select: mediaSelect });
  // Alt naslovne slike se prikazuje javno.
  updateTag(CACHE_TAGS.posts);
  return { ok: true, data: toMediaItem(row), message: "Sačuvano." };
}

export interface MediaUsage {
  posts: { id: string; title: string; asCover: boolean; inContent: boolean }[];
}

async function findUsage(id: string, url: string): Promise<MediaUsage> {
  const [covers, inContent] = await Promise.all([
    db.post.findMany({ where: { coverImageId: id }, select: { id: true, title: true } }),
    db.$queryRaw<{ id: string; title: string }[]>`
      SELECT "id", "title" FROM "Post"
      WHERE strpos("content"::text, ${id}) > 0 OR strpos("content"::text, ${url}) > 0
      LIMIT 100`,
  ]);
  const map = new Map<string, MediaUsage["posts"][number]>();
  for (const p of covers) map.set(p.id, { id: p.id, title: p.title, asCover: true, inContent: false });
  for (const p of inContent) {
    const prev = map.get(p.id);
    map.set(p.id, { id: p.id, title: p.title, asCover: prev?.asCover ?? false, inContent: true });
  }
  return { posts: [...map.values()] };
}

/** Gde se slika koristi (naslovna slika ili u sadržaju teksta) — za upozorenje pre brisanja. */
export async function getMediaUsageAction(id: unknown): Promise<ActionResult<MediaUsage>> {
  await requireAdmin();
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) return { ok: false, error: "Neispravan zahtev." };
  const media = await db.mediaAsset.findUnique({ where: { id: parsed.data }, select: { id: true, url: true } });
  if (!media) return { ok: false, error: "Slika ne postoji." };
  return { ok: true, data: await findUsage(media.id, media.url) };
}

/** Briše fajl sa UploadThing-a pa red u bazi (naslovne slike tekstova postaju prazne: onDelete SetNull). */
export async function deleteMediaAction(id: unknown): Promise<ActionResult> {
  await requireAdmin();
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) return { ok: false, error: "Neispravan zahtev." };
  const media = await db.mediaAsset.findUnique({
    where: { id: parsed.data },
    select: { id: true, storageKey: true, provider: true },
  });
  if (!media) return { ok: false, error: "Slika je već obrisana." };

  if (media.provider === "uploadthing") {
    if (!isStorageConfigured()) return { ok: false, error: STORAGE_NOT_CONFIGURED };
    try {
      const res = await deleteStoredFiles(media.storageKey);
      if (!res.success) return { ok: false, error: "Brisanje fajla sa UploadThing-a nije uspelo." };
    } catch (e) {
      console.error("[media] UploadThing delete failed", e);
      return { ok: false, error: "Brisanje fajla sa UploadThing-a nije uspelo." };
    }
  }
  const covers = await db.post.findMany({ where: { coverImageId: media.id }, select: { slug: true } });
  await db.mediaAsset.delete({ where: { id: media.id } });
  updateTag(CACHE_TAGS.posts);
  for (const c of covers) updateTag(CACHE_TAGS.post(c.slug));
  return { ok: true, data: undefined, message: "Slika je obrisana." };
}
