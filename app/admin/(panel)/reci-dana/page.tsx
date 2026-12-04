import { Languages, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { z } from "zod";
import { AdminPageHeader } from "@/components/admin";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth";
import { getWordOfToday } from "@/lib/data";
import { db, type Prisma } from "@/lib/db";
import { dateKeyToDbDate, dbDateToKey, formatDate, todayInBelgrade } from "@/lib/time";
import type { WordOfTheDayItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { deleteWordAction } from "./actions";
import { WordDialog } from "./_components/word-dialog";

export const metadata: Metadata = { title: "Reči dana" };

const PAGE_SIZE = 30;
const FILTERS = [
  { value: "ALL", label: "Sve" },
  { value: "UPCOMING", label: "Zakazane" },
  { value: "PAST", label: "Prikazane" },
  { value: "ROTATION", label: "U rotaciji" },
] as const;
type Filter = (typeof FILTERS)[number]["value"];

const querySchema = z.object({
  filter: z.enum(["ALL", "UPCOMING", "PAST", "ROTATION"]).catch("ALL").default("ALL"),
  q: z.string().trim().max(100).catch("").default(""),
  page: z.coerce.number().int().min(1).max(10_000).catch(1).default(1),
});

function filterWhere(filter: Filter, today: Date): Prisma.WordOfTheDayWhereInput {
  switch (filter) {
    case "UPCOMING":
      return { featuredOn: { gt: today } };
    case "PAST":
      return { featuredOn: { lte: today } };
    case "ROTATION":
      return { featuredOn: null };
    default:
      return {};
  }
}

async function WordList({ searchParams }: { searchParams: PageProps<"/admin/reci-dana">["searchParams"] }) {
  await requireAdmin();
  const { filter, q, page } = querySchema.parse(await searchParams);
  const todayKey = todayInBelgrade();
  const today = dateKeyToDbDate(todayKey);
  const search: Prisma.WordOfTheDayWhereInput = q
    ? {
        OR: [
          { word: { contains: q, mode: "insensitive" } },
          { translation: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};
  const where: Prisma.WordOfTheDayWhereInput = { AND: [filterWhere(filter, today), search] };

  const [total, rows, current] = await Promise.all([
    db.wordOfTheDay.count({ where }),
    db.wordOfTheDay.findMany({
      where,
      orderBy: [{ featuredOn: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    getWordOfToday(todayKey),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const words: WordOfTheDayItem[] = rows.map((w) => ({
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
  }));

  const href = (f: Filter) => {
    const sp = new URLSearchParams();
    if (f !== "ALL") sp.set("filter", f);
    if (q) sp.set("q", q);
    const qs = sp.toString();
    return qs ? `/admin/reci-dana?${qs}` : "/admin/reci-dana";
  };

  return (
    <>
      {current ? (
        <p className="mb-6 rounded-xl border bg-card px-4 py-3 text-sm shadow-soft">
          Danas na sajtu:{" "}
          <span lang="nb" className="font-heading text-base text-fjord">
            {current.word}
          </span>{" "}
          <span className="text-muted-foreground">
            — {current.translation}
            {current.featuredOn ? " (zakazana za danas)" : " (iz rotacije)"}
          </span>
        </p>
      ) : null}

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filter reči" className="-mx-1 overflow-x-auto px-1">
          <ul className="flex gap-1">
            {FILTERS.map((f) => (
              <li key={f.value}>
                <Link
                  href={href(f.value)}
                  aria-current={filter === f.value ? "page" : undefined}
                  className={cn(
                    "inline-flex h-10 items-center rounded-lg px-3 text-sm whitespace-nowrap transition-colors hover:bg-muted",
                    filter === f.value && "bg-secondary font-medium text-secondary-foreground",
                  )}
                >
                  {f.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <form role="search" action="/admin/reci-dana" className="flex gap-2">
          {filter !== "ALL" ? <input type="hidden" name="filter" value={filter} /> : null}
          <div className="relative flex-1 lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Reč ili prevod"
              aria-label="Pretraga reči"
              className="h-10 pl-9"
            />
          </div>
          <Button type="submit" variant="outline" className="h-10">
            Traži
          </Button>
        </form>
      </div>

      {words.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <Languages className="mx-auto size-8 text-muted-foreground" aria-hidden />
          <p className="mt-3 text-muted-foreground">{q ? `Nema reči za „${q}“.` : "Nema reči u ovoj grupi."}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-soft">
          <ul className="divide-y">
            {words.map((w) => {
              const isToday = current?.id === w.id;
              const upcoming = w.featuredOn !== null && w.featuredOn > todayKey;
              return (
                <li key={w.id} className="flex items-start gap-4 px-4 py-3 md:px-5">
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-baseline gap-x-2">
                      <span lang="nb" className="font-heading text-lg text-fjord">
                        {w.gender ? <span className="text-sm text-muted-foreground">{w.gender} </span> : null}
                        {w.word}
                      </span>
                      <span className="text-sm text-muted-foreground">{w.pronunciation}</span>
                      {isToday ? (
                        <span className="rounded-full bg-aurora-teal/15 px-2 py-0.5 text-xs font-semibold text-fjord">
                          Danas
                        </span>
                      ) : null}
                    </p>
                    <p className="text-sm">{w.translation}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {w.featuredOn
                        ? `${upcoming ? "Zakazana za" : "Prikazana"} ${formatDate(dateKeyToDbDate(w.featuredOn), "long")}`
                        : "U rotaciji"}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <WordDialog initial={w} today={todayKey} />
                    <ConfirmDeleteButton
                      label={`Obriši reč „${w.word}“`}
                      title="Obrisati reč?"
                      description={`„${w.word}“ će biti trajno obrisana iz arhive reči dana.`}
                      action={deleteWordAction.bind(null, w.id)}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <AdminPagination
        page={page}
        totalPages={totalPages}
        basePath="/admin/reci-dana"
        params={{ filter: filter === "ALL" ? undefined : filter, q: q || undefined }}
      />
    </>
  );
}

async function NewWordButton() {
  await requireAdmin();
  return <WordDialog today={todayInBelgrade()} />;
}

export default function WordsPage(props: PageProps<"/admin/reci-dana">) {
  return (
    <>
      <AdminPageHeader
        title="Reči dana"
        description="Reč sa datumom se prikazuje tog dana (po beogradskom vremenu). Reči bez datuma se smenjuju redom."
        actions={
          <Suspense fallback={<Skeleton className="h-11 w-32" />}>
            <NewWordButton />
          </Suspense>
        }
      />
      <Suspense
        fallback={
          <div className="space-y-3" aria-busy="true">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-96 w-full" />
          </div>
        }
      >
        <WordList searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
