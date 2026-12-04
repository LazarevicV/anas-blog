"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { categorySchema } from "@/lib/admin/validation";
import { CACHE_TAGS } from "@/lib/data";
import { db } from "@/lib/db";
import type { ActionResult } from "@/lib/types";
import { idSchema, toFieldErrors } from "@/lib/validation/common";

function invalidate() {
  updateTag(CACHE_TAGS.categories);
  // Kategorija se prikazuje na karticama i stranama tekstova.
  updateTag(CACHE_TAGS.posts);
}

/** Nova kategorija ili izmena postojeće (slug mora biti jedinstven). */
export async function saveCategoryAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  await requireAdmin();
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Proverite označena polja.", fieldErrors: toFieldErrors(parsed.error) };
  const { id, ...data } = parsed.data;

  const clash = await db.category.findUnique({ where: { slug: data.slug }, select: { id: true } });
  if (clash && clash.id !== id)
    return { ok: false, error: "Proverite označena polja.", fieldErrors: { slug: ["Ovaj slug je već zauzet."] } };

  if (id) {
    const prev = await db.category.findUnique({ where: { id }, select: { slug: true } });
    if (!prev) return { ok: false, error: "Kategorija ne postoji." };
    await db.category.update({ where: { id }, data });
    invalidate();
    return { ok: true, data: { id }, message: "Kategorija je sačuvana." };
  }
  const row = await db.category.create({ data, select: { id: true } });
  invalidate();
  return { ok: true, data: row, message: "Kategorija je dodata." };
}

/** Briše kategoriju; tekstovi ostaju bez kategorije (onDelete: SetNull). */
export async function deleteCategoryAction(id: unknown): Promise<ActionResult> {
  await requireAdmin();
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) return { ok: false, error: "Neispravan zahtev." };
  const row = await db.category.findUnique({ where: { id: parsed.data }, select: { slug: true } });
  if (!row) return { ok: false, error: "Kategorija je već obrisana." };
  await db.category.delete({ where: { id: parsed.data } });
  invalidate();
  return { ok: true, data: undefined, message: "Kategorija je obrisana." };
}
