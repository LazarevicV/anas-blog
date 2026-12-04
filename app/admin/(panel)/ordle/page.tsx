import { ExternalLink, Grid3X3, Search } from "lucide-react";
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
import { getAdminOrdleOfToday } from "@/lib/data";
import { db, type Prisma } from "@/lib/db";
import { dateKeyToDbDate, dbDateToKey, formatDate, todayInBelgrade } from "@/lib/time";
import type { OrdleAdminItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { deleteOrdleAction } from "./actions";
import { OrdleDialog } from "./_components/ordle-dialog";

export const metadata: Metadata = { title: "Ordle" };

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

function filterWhere(filter: Filter, today: Date): Prisma.OrdlePuzzleWhereInput {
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

async function OrdleList({ searchParams }: { searchParams: PageProps<"/admin/ordle">["searchParams"] }) {
  await requireAdmin();
  const { filter, q, page } = querySchema.parse(await searchParams);
  const todayKey = todayInBelgrade();
  const today = dateKeyToDbDate(todayKey);
  const search: Prisma.OrdlePuzzleWhereInput = q
    ? {
        OR: [
          { word: { contains: q, mode: "insensitive" } },
          { translation: { contains: q, mode: "insensitive" } },
          { hint: { contains: q, mode: "insensitive" } },
        ],
      }
    : {};
  const where: Prisma.OrdlePuzzleWhereInput = { AND: [filterWhere(filter, today), search] };

  const [total, rows, current] = await Promise.all([
    db.ordlePuzzle.count({ where }),
    db.ordlePuzzle.findMany({
      where,
      orderBy: [{ featuredOn: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    getAdminOrdleOfToday(todayKey),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const puzzles: OrdleAdminItem[] = rows.map((p) => ({
    id: p.id,
    word: p.word,
    pronunciation: p.pronunciation,
    partOfSpeech: p.partOfSpeech,
    gender: p.gender,
    translation: p.translation,
    hint: p.hint,
    exampleNo: p.exampleNo,
    exampleSr: p.exampleSr,
    note: p.note,
    audioUrl: p.audioUrl,
    featuredOn: p.featuredOn ? dbDateToKey(p.featuredOn) : null,
  }));

  const href = (f: Filter) => {
    const sp = new URLSearchParams();
    if (f !== "ALL") sp.set("filter", f);
    if (q) sp.set("q", q);
    const qs = sp.toString();
    return qs ? `/admin/ordle?${qs}` : "/admin/ordle";
  };

  return (
    <>
      {current ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 text-sm shadow-soft">
          <p>
            Danas na sajtu:{" "}
            <span lang="nb" className="font-heading text-base text-fjord">
              {current.word}
            </span>{" "}
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground tabular-nums">
              {[...current.word].length} slova
            </span>{" "}
            <span className="text-muted-foreground">
              — {current.translation}
              {current.featuredOn ? " (zakazana za danas)" : " (iz rotacije)"}
            </span>
          </p>
          <Button asChild variant="outline" size="sm" className="h-8">
            <Link href="/ordle" target="_blank" rel="noopener noreferrer">
              Otvori igru
              <ExternalLink className="size-3.5" aria-hidden />
            </Link>
          </Button>
        </div>
      ) : null}

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filter zagonetki" className="-mx-1 overflow-x-auto px-1">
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
        <form role="search" action="/admin/ordle" className="flex gap-2">
          {filter !== "ALL" ? <input type="hidden" name="filter" value={filter} /> : null}
          <div className="relative flex-1 lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Reč, prevod ili nagoveštaj"
              aria-label="Pretraga Ordle zagonetki"
              className="h-10 pl-9"
            />
          </div>
          <Button type="submit" variant="outline" className="h-10">
            Traži
          </Button>
        </form>
      </div>

      {puzzles.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <Grid3X3 className="mx-auto size-8 text-muted-foreground" aria-hidden />
          <p className="mt-3 text-muted-foreground">{q ? `Nema zagonetki za „${q}“.` : "Nema zagonetki u ovoj grupi."}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-soft">
          <ul className="divide-y">
            {puzzles.map((p) => {
              const isToday = current?.id === p.id;
              const upcoming = p.featuredOn !== null && p.featuredOn > todayKey;
              return (
                <li key={p.id} className="flex items-start gap-4 px-4 py-3 md:px-5">
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span lang="nb" className="font-heading text-lg text-fjord">
                        {p.gender ? <span className="text-sm text-muted-foreground">{p.gender} </span> : null}
                        {p.word}
                      </span>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground tabular-nums">
                        {[...p.word].length} slova
                      </span>
                      {p.pronunciation ? <span className="text-sm text-muted-foreground">{p.pronunciation}</span> : null}
                      {isToday ? (
                        <span className="rounded-full bg-aurora-teal/15 px-2 py-0.5 text-xs font-semibold text-fjord">
                          Danas
                        </span>
                      ) : null}
                    </p>
                    <p className="text-sm">{p.translation}</p>
                    {p.hint ? <p className="mt-0.5 text-xs text-muted-foreground">Pomoć: {p.hint}</p> : null}
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {p.featuredOn
                        ? `${upcoming ? "Zakazana za" : "Prikazana"} ${formatDate(dateKeyToDbDate(p.featuredOn), "long")}`
                        : "U rotaciji"}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <OrdleDialog initial={p} today={todayKey} />
                    <ConfirmDeleteButton
                      label={`Obriši zagonetku „${p.word}“`}
                      title="Obrisati Ordle zagonetku?"
                      description={`„${p.word}“ će biti trajno obrisana sa liste Ordle zagonetki.`}
                      action={deleteOrdleAction.bind(null, p.id)}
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
        basePath="/admin/ordle"
        params={{ filter: filter === "ALL" ? undefined : filter, q: q || undefined }}
      />
    </>
  );
}

async function NewOrdleButton() {
  await requireAdmin();
  return <OrdleDialog today={todayInBelgrade()} />;
}

export default function AdminOrdlePage(props: PageProps<"/admin/ordle">) {
  return (
    <>
      <AdminPageHeader
        title="Ordle"
        description="Dnevna igra pogađanja norveške reči (4–8 slova). Zagonetka sa datumom važi tog dana (po beogradskom vremenu); bez datuma ulazi u rotaciju."
        actions={
          <Suspense fallback={<Skeleton className="h-11 w-36" />}>
            <NewOrdleButton />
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
        <OrdleList searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
