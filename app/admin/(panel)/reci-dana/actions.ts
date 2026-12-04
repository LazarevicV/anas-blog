"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { wordSchema } from "@/lib/admin/validation";
import { CACHE_TAGS } from "@/lib/data";
import { db } from "@/lib/db";
import { dateKeyToDbDate } from "@/lib/time";
import type { ActionResult } from "@/lib/types";
import { idSchema, toFieldErrors } from "@/lib/validation/common";

/** Nova reč ili izmena postojeće. `featuredOn` je beogradski dan ("YYYY-MM-DD") ili prazno (rotacija). */
export async function saveWordAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  await requireAdmin();
  const parsed = wordSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Proverite označena polja.", fieldErrors: toFieldErrors(parsed.error) };
  const { id, featuredOn, ...rest } = parsed.data;

  let featuredDate: Date | null = null;
  if (featuredOn) {
    try {
      featuredDate = dateKeyToDbDate(featuredOn);
    } catch {
      return { ok: false, error: "Proverite označena polja.", fieldErrors: { featuredOn: ["Neispravan datum."] } };
    }
    const clash = await db.wordOfTheDay.findUnique({
      where: { featuredOn: featuredDate },
      select: { id: true, word: true },
    });
    if (clash && clash.id !== id)
      return {
        ok: false,
        error: "Proverite označena polja.",
        fieldErrors: { featuredOn: [`Za ovaj dan je već zakazana reč „${clash.word}“.`] },
      };
  }

  const data = { ...rest, featuredOn: featuredDate };
  if (id) {
    const exists = await db.wordOfTheDay.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return { ok: false, error: "Reč ne postoji." };
    await db.wordOfTheDay.update({ where: { id }, data });
    updateTag(CACHE_TAGS.words);
    return { ok: true, data: { id }, message: "Reč je sačuvana." };
  }
  const row = await db.wordOfTheDay.create({ data, select: { id: true } });
  updateTag(CACHE_TAGS.words);
  return { ok: true, data: row, message: "Reč je dodata." };
}

export async function deleteWordAction(id: unknown): Promise<ActionResult> {
  await requireAdmin();
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) return { ok: false, error: "Neispravan zahtev." };
  const exists = await db.wordOfTheDay.findUnique({ where: { id: parsed.data }, select: { id: true } });
  if (!exists) return { ok: false, error: "Reč je već obrisana." };
  await db.wordOfTheDay.delete({ where: { id: parsed.data } });
  updateTag(CACHE_TAGS.words);
  return { ok: true, data: undefined, message: "Reč je obrisana." };
}
