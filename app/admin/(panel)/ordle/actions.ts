"use server";

import { updateTag } from "next/cache";
import { ordlePuzzleSchema } from "@/lib/admin/validation";
import { requireAdmin } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/data";
import { db } from "@/lib/db";
import { dateKeyToDbDate } from "@/lib/time";
import type { ActionResult } from "@/lib/types";
import { idSchema, toFieldErrors } from "@/lib/validation/common";

/** Nova Ordle zagonetka ili izmena postojeće. `featuredOn` je beogradski dan ("YYYY-MM-DD") ili prazno (rotacija). */
export async function saveOrdleAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  await requireAdmin();
  const parsed = ordlePuzzleSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Proverite označena polja.", fieldErrors: toFieldErrors(parsed.error) };
  }
  const { id, featuredOn, ...rest } = parsed.data;

  let featuredDate: Date | null = null;
  if (featuredOn) {
    try {
      featuredDate = dateKeyToDbDate(featuredOn);
    } catch {
      return { ok: false, error: "Proverite označena polja.", fieldErrors: { featuredOn: ["Neispravan datum."] } };
    }
    const clash = await db.ordlePuzzle.findUnique({
      where: { featuredOn: featuredDate },
      select: { id: true, word: true },
    });
    if (clash && clash.id !== id) {
      return {
        ok: false,
        error: "Proverite označena polja.",
        fieldErrors: { featuredOn: [`Za ovaj dan je već zakazana zagonetka „${clash.word}“.`] },
      };
    }
  }

  const data = { ...rest, featuredOn: featuredDate };
  try {
    if (id) {
      const exists = await db.ordlePuzzle.findUnique({ where: { id }, select: { id: true } });
      if (!exists) return { ok: false, error: "Zagonetka ne postoji." };
      await db.ordlePuzzle.update({ where: { id }, data });
      updateTag(CACHE_TAGS.ordle);
      return { ok: true, data: { id }, message: "Ordle zagonetka je sačuvana." };
    }
    const row = await db.ordlePuzzle.create({ data, select: { id: true } });
    updateTag(CACHE_TAGS.ordle);
    return { ok: true, data: row, message: "Ordle zagonetka je dodata." };
  } catch (e) {
    if (e && typeof e === "object" && "code" in e && e.code === "P2002") {
      return {
        ok: false,
        error: "Proverite označena polja.",
        fieldErrors: { featuredOn: ["Za ovaj dan već postoji zakazana zagonetka."] },
      };
    }
    throw e;
  }
}

export async function deleteOrdleAction(id: unknown): Promise<ActionResult> {
  await requireAdmin();
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) return { ok: false, error: "Neispravan zahtev." };
  const exists = await db.ordlePuzzle.findUnique({ where: { id: parsed.data }, select: { id: true } });
  if (!exists) return { ok: false, error: "Zagonetka je već obrisana." };
  await db.ordlePuzzle.delete({ where: { id: parsed.data } });
  updateTag(CACHE_TAGS.ordle);
  return { ok: true, data: undefined, message: "Ordle zagonetka je obrisana." };
}
