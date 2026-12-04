import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { normalizeNorwegianWord, ORDLE_MAX_ATTEMPTS, ordleEditionNumber } from "@/lib/ordle/game";
import { dateKeyToDbDate, dayIndex, dbDateToKey, todayInBelgrade } from "@/lib/time";
import type { OrdleAdminItem, OrdleReveal, PublicOrdlePuzzle } from "@/lib/types";
import { CACHE_TAGS } from "./cache-tags";

type OrdleRow = NonNullable<Awaited<ReturnType<typeof db.ordlePuzzle.findFirst>>>;

function toAdminItem(row: OrdleRow): OrdleAdminItem {
  return {
    id: row.id,
    word: normalizeNorwegianWord(row.word),
    pronunciation: row.pronunciation,
    partOfSpeech: row.partOfSpeech,
    gender: row.gender,
    translation: row.translation,
    hint: row.hint,
    exampleNo: row.exampleNo,
    exampleSr: row.exampleSr,
    note: row.note,
    audioUrl: row.audioUrl,
    featuredOn: row.featuredOn ? dbDateToKey(row.featuredOn) : null,
  };
}

export function toOrdleReveal(row: OrdleAdminItem): OrdleReveal {
  return {
    word: row.word,
    pronunciation: row.pronunciation,
    partOfSpeech: row.partOfSpeech,
    gender: row.gender,
    translation: row.translation,
    exampleNo: row.exampleNo,
    exampleSr: row.exampleSr,
    note: row.note,
    audioUrl: row.audioUrl,
  };
}

async function resolveOrdleForDate(dateKey: string): Promise<OrdleAdminItem | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.ordle);

  const dbDate = dateKeyToDbDate(dateKey);
  const scheduled = await db.ordlePuzzle.findUnique({ where: { featuredOn: dbDate } });
  if (scheduled) return toAdminItem(scheduled);

  const pool = await db.ordlePuzzle.findMany({ where: { featuredOn: null }, orderBy: { createdAt: "asc" } });
  if (pool.length > 0) {
    return toAdminItem(pool[dayIndex(dateKey) % pool.length]!);
  }

  const latest = await db.ordlePuzzle.findFirst({
    where: { featuredOn: { lte: dbDate } },
    orderBy: { featuredOn: "desc" },
  });
  return latest ? toAdminItem(latest) : null;
}

/**
 * Javni metapodaci današnjeg Ordle-a (Europe/Belgrade).
 * Nikada ne vraća samu reč niti prevod/primer — oni se otkrivaju tek kroz server akcije.
 */
export async function getPublicOrdleOfToday(dateKey?: string): Promise<PublicOrdlePuzzle | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.ordle);

  const key = dateKey ?? todayInBelgrade();
  const item = await resolveOrdleForDate(key);
  if (!item) return null;

  return {
    id: item.id,
    dateKey: key,
    editionNumber: ordleEditionNumber(key),
    wordLength: [...item.word].length,
    maxAttempts: ORDLE_MAX_ATTEMPTS,
    hasCustomHint: Boolean(item.hint?.trim()),
    hasGrammarHint: Boolean(item.partOfSpeech?.trim() || item.gender?.trim()),
  };
}

/** Današnja Ordle zagonetka za admin prikaz (pozivalac MORA prethodno da pozove requireAdmin()). */
export async function getAdminOrdleOfToday(dateKey?: string): Promise<OrdleAdminItem | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.ordle);

  const key = dateKey ?? todayInBelgrade();
  return resolveOrdleForDate(key);
}

/**
 * Vraća pun zapis samo za današnju aktivnu zagonetku (ili zagonetku kojoj je datum prošao),
 * da niko ne bi mogao pogađati ID buduće zakazane zagonetke.
 */
export async function getPlayableOrdleById(puzzleId: string, dateKey?: string): Promise<OrdleAdminItem | null> {
  const key = dateKey ?? todayInBelgrade();
  const todayItem = await resolveOrdleForDate(key);
  if (todayItem && todayItem.id === puzzleId) return todayItem;

  const row = await db.ordlePuzzle.findUnique({ where: { id: puzzleId } });
  if (!row) return null;
  if (row.featuredOn && dbDateToKey(row.featuredOn) > key) return null;
  if (!row.featuredOn) return null;
  return toAdminItem(row);
}
