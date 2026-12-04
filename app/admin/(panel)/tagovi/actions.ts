"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { tagSchema } from "@/lib/admin/validation";
import { CACHE_TAGS } from "@/lib/data";
import { db } from "@/lib/db";
import type { ActionResult } from "@/lib/types";
import { idSchema, toFieldErrors } from "@/lib/validation/common";

function invalidate() {
  updateTag(CACHE_TAGS.tags);
  // Tagovi se prikazuju na stranama tekstova.
  updateTag(CACHE_TAGS.posts);
}

/** Novi tag ili izmena postojećeg (slug mora biti jedinstven). */
export async function saveTagAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  await requireAdmin();
  const parsed = tagSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Proverite označena polja.", fieldErrors: toFieldErrors(parsed.error) };
  const { id, ...data } = parsed.data;

  const clash = await db.tag.findUnique({ where: { slug: data.slug }, select: { id: true } });
  if (clash && clash.id !== id)
    return { ok: false, error: "Proverite označena polja.", fieldErrors: { slug: ["Ovaj slug je već zauzet."] } };

  if (id) {
    const exists = await db.tag.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return { ok: false, error: "Tag ne postoji." };
    await db.tag.update({ where: { id }, data });
    invalidate();
    return { ok: true, data: { id }, message: "Tag je sačuvan." };
  }
  const row = await db.tag.create({ data, select: { id: true } });
  invalidate();
  return { ok: true, data: row, message: "Tag je dodat." };
}

/** Briše tag i njegove veze sa tekstovima (tekstovi ostaju). */
export async function deleteTagAction(id: unknown): Promise<ActionResult> {
  await requireAdmin();
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) return { ok: false, error: "Neispravan zahtev." };
  const exists = await db.tag.findUnique({ where: { id: parsed.data }, select: { id: true } });
  if (!exists) return { ok: false, error: "Tag je već obrisan." };
  await db.tag.delete({ where: { id: parsed.data } });
  invalidate();
  return { ok: true, data: undefined, message: "Tag je obrisan." };
}
