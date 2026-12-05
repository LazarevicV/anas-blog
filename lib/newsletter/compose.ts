import "server-only";
import { publishedPostWhere } from "@/lib/data";
import { postSummarySelect, toPostSummary } from "@/lib/data/mappers";
import { getWordOfToday } from "@/lib/data/words";
import { db } from "@/lib/db";
import type { NewsletterContent } from "@/lib/email";
import { belgradeDateKey } from "@/lib/time";
import type { NewsletterInput } from "@/lib/admin/validation";
import { absoluteUrl } from "@/lib/utils";

const DAY = 86_400_000;
export const WEEK_DAYS = 7;

/**
 * „Reči nedelje": reči koje su bile Reč dana u poslednjih 7 dana (uključujući danas), od najstarije.
 * Računa se isto kao na sajtu (zakazana reč ili rotacija), pa se poklapa sa onim što su čitaoci videli.
 */
export async function getWordsOfTheWeek(now: Date = new Date()) {
  const keys = Array.from({ length: WEEK_DAYS }, (_, i) =>
    belgradeDateKey(new Date(now.getTime() - (WEEK_DAYS - 1 - i) * DAY)),
  );
  const words = await Promise.all(keys.map((k) => getWordOfToday(k)));
  const seen = new Set<string>();
  return words.filter((w): w is NonNullable<typeof w> => {
    if (!w || seen.has(w.id)) return false;
    seen.add(w.id);
    return true;
  });
}

/** Objavljeni tekstovi za izbor u formi (najnoviji prvi). */
export async function listNewsletterPostOptions(limit = 25) {
  const rows = await db.post.findMany({
    where: publishedPostWhere(),
    select: { id: true, title: true, publishedAt: true },
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    take: limit,
  });
  return rows.map((r) => ({ id: r.id, title: r.title, publishedAt: r.publishedAt?.toISOString() ?? null }));
}

function absolute(url: string): string {
  return /^https?:\/\//i.test(url) ? url : absoluteUrl(url);
}

/** Sastavlja sadržaj izdanja iz forme. Tekst mora biti javno objavljen. */
export async function buildNewsletterContent(
  input: NewsletterInput,
): Promise<{ ok: true; content: NewsletterContent } | { ok: false; error: string }> {
  let post: NewsletterContent["post"] = null;
  if (input.postId) {
    const row = await db.post.findFirst({
      where: { ...publishedPostWhere(), id: input.postId },
      select: postSummarySelect,
    });
    if (!row) return { ok: false, error: "Izabrani tekst nije objavljen ili više ne postoji." };
    const p = toPostSummary(row);
    post = {
      title: p.title,
      excerpt: p.excerpt,
      url: absoluteUrl(`/blog/${p.slug}`),
      category: p.category?.name ?? null,
      coverUrl: p.coverImage ? absolute(p.coverImage.url) : null,
      coverAlt: p.coverImage?.alt ?? "",
    };
  }

  const words = input.includeWords ? await getWordsOfTheWeek() : [];
  if (!post && words.length === 0 && !input.intro) return { ok: false, error: "Pismo je prazno." };

  return {
    ok: true,
    content: {
      subject: input.subject,
      intro: input.intro ?? null,
      post,
      words: words.map((w) => ({
        word: w.word,
        pronunciation: w.pronunciation,
        partOfSpeech: w.partOfSpeech,
        gender: w.gender,
        translation: w.translation,
        exampleNo: w.exampleNo,
        exampleSr: w.exampleSr,
      })),
      wordsUrl: absoluteUrl("/rec-dana"),
    },
  };
}

export const unsubscribePageUrl = (token: string) =>
  absoluteUrl(`/newsletter/odjava?token=${encodeURIComponent(token)}`);
export const oneClickUnsubscribeUrl = (token: string) =>
  absoluteUrl(`/api/newsletter/unsubscribe?token=${encodeURIComponent(token)}`);

/** Linkovi u pismu moraju voditi na pravi sajt, ne na localhost. */
export function siteUrlProblem(): string | null {
  const base = absoluteUrl("/");
  if (process.env.NODE_ENV === "production" && /localhost|127\.0\.0\.1/.test(base)) {
    return "NEXT_PUBLIC_SITE_URL nije podešen (linkovi bi vodili na localhost). Podesite ga u Vercel-u i ponovo deploy-ujte.";
  }
  return null;
}
