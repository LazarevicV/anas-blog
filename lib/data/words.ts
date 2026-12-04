import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { dateKeyToDbDate, dayIndex, dbDateToKey, todayInBelgrade } from "@/lib/time";
import type { Paginated, WordOfTheDayItem } from "@/lib/types";
import { CACHE_TAGS } from "./cache-tags";

type WordRow = Awaited<ReturnType<typeof db.wordOfTheDay.findFirst>> & {};

function toItem(w: NonNullable<WordRow>): WordOfTheDayItem {
  return {
    id: w.id,
    word: w.word,
    pronunciation: w.pronunciation,
    partOfSpeech: w.partOfSpeech,
    gender: w.gender,
    translation: w.translation,
    exampleNo: w.exampleNo,
    exampleSr: w.exampleSr,
    note: w.note,
    audioUrl: w.audioUrl,
    featuredOn: w.featuredOn ? dbDateToKey(w.featuredOn) : null,
  };
}

/**
 * Reč dana za današnji dan u Beogradu (Europe/Belgrade).
 * 1) reč zakazana baš za danas (featuredOn), 2) inače deterministička rotacija kroz reči bez datuma.
 * `dateKey` ("YYYY-MM-DD") se može proslediti (npr. za testove); podrazumevano danas.
 */
export async function getWordOfToday(dateKey?: string): Promise<WordOfTheDayItem | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.words);

  const key = dateKey ?? todayInBelgrade();
  const scheduled = await db.wordOfTheDay.findUnique({ where: { featuredOn: dateKeyToDbDate(key) } });
  if (scheduled) return toItem(scheduled);

  const pool = await db.wordOfTheDay.findMany({ where: { featuredOn: null }, orderBy: { createdAt: "asc" } });
  if (pool.length === 0) {
    const latest = await db.wordOfTheDay.findFirst({
      where: { featuredOn: { lte: dateKeyToDbDate(key) } },
      orderBy: { featuredOn: "desc" },
    });
    return latest ? toItem(latest) : null;
  }
  return toItem(pool[dayIndex(key) % pool.length]!);
}

/** Arhiva: reči čiji je dan prošao ili je danas (najnovije prve). */
export async function listPastWords(page = 1, pageSize = 20): Promise<Paginated<WordOfTheDayItem>> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.words);

  const where = { featuredOn: { lte: dateKeyToDbDate(todayInBelgrade()) } };
  const [total, rows] = await Promise.all([
    db.wordOfTheDay.count({ where }),
    db.wordOfTheDay.findMany({
      where,
      orderBy: { featuredOn: "desc" },
      skip: (Math.max(1, page) - 1) * pageSize,
      take: pageSize,
    }),
  ]);
  return { items: rows.map(toItem), page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}
