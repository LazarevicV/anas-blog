import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth";
import { listSubscribers, type SubscriberStatusFilter } from "@/lib/community/admin-queries";
import { subscriberFilterSchema } from "@/lib/community/validation";
import { communityText } from "@/lib/i18n/sr/community";
import { formatDate } from "@/lib/time";
import { cn } from "@/lib/utils";
import { SubscriberRow } from "./_components/subscriber-row";

export const metadata: Metadata = { title: "Pretplatnici" };

const t = communityText.admin.subscribers;
const STATUSES: SubscriberStatusFilter[] = ["ACTIVE", "PENDING", "UNSUBSCRIBED"];

function href(params: { status?: string; q?: string; page?: number }) {
  const sp = new URLSearchParams();
  if (params.status) sp.set("status", params.status);
  if (params.q) sp.set("q", params.q);
  if (params.page && params.page > 1) sp.set("page", String(params.page));
  const qs = sp.toString();
  return `/admin/pretplatnici${qs ? `?${qs}` : ""}`;
}

async function SubscribersContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const filter = subscriberFilterSchema.parse({
    status: typeof sp.status === "string" ? sp.status : undefined,
    q: typeof sp.q === "string" ? sp.q : undefined,
  });
  const pageNum = Number(typeof sp.page === "string" ? sp.page : 1);
  const page = Number.isInteger(pageNum) && pageNum > 0 ? Math.min(pageNum, 10_000) : 1;

  const { rows, total, totalPages, counts } = await listSubscribers({ ...filter, page });
  const exportQs = new URLSearchParams();
  if (filter.status) exportQs.set("status", filter.status);
  if (filter.q) exportQs.set("q", filter.q);
  const exportHref = `/api/admin/subscribers/export${exportQs.size ? `?${exportQs}` : ""}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <nav aria-label={t.status} className="flex flex-wrap gap-2">
          <Link
            href={href({ q: filter.q })}
            aria-current={!filter.status ? "page" : undefined}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors",
              !filter.status
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card hover:bg-muted",
            )}
          >
            {t.all}
            <span className="text-xs tabular-nums opacity-80">
              {counts.ACTIVE + counts.PENDING + counts.UNSUBSCRIBED}
            </span>
          </Link>
          {STATUSES.map((s) => (
            <Link
              key={s}
              href={href({ status: s, q: filter.q })}
              aria-current={filter.status === s ? "page" : undefined}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors",
                filter.status === s
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:bg-muted",
              )}
            >
              {t.statuses[s]}
              <span className="text-xs tabular-nums opacity-80">{counts[s]}</span>
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <form action="/admin/pretplatnici" method="get" role="search" className="flex gap-2">
            {filter.status ? <input type="hidden" name="status" value={filter.status} /> : null}
            <Input
              type="search"
              name="q"
              defaultValue={filter.q ?? ""}
              placeholder={t.search}
              aria-label={t.search}
              className="h-10 sm:w-64"
            />
            <Button type="submit" variant="outline" className="h-10">
              Traži
            </Button>
          </form>
          <Button asChild variant="secondary" className="h-10">
            <a href={exportHref} download>
              {t.export}
            </a>
          </Button>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">{t.empty}</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-left text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Email
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Status
                  </th>
                  <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">
                    Izvor
                  </th>
                  <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">
                    Prijavljen
                  </th>
                  <th scope="col" className="hidden px-4 py-3 font-medium lg:table-cell">
                    Potvrđen
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    <span className="sr-only">Akcije</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((r) => (
                  <SubscriberRow
                    key={r.id}
                    id={r.id}
                    email={r.email}
                    statusLabel={t.statuses[r.status]}
                    status={r.status}
                    source={r.source}
                    createdAt={formatDate(r.createdAt, "dateTime")}
                    confirmedAt={r.confirmedAt ? formatDate(r.confirmedAt, "dateTime") : null}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>Ukupno: {total}</span>
        {totalPages > 1 ? (
          <nav aria-label="Strane" className="flex items-center gap-4">
            {page > 1 ? (
              <Link className="text-link underline" href={href({ ...filter, page: page - 1 })}>
                ← Prethodna
              </Link>
            ) : null}
            <span>
              {page} / {totalPages}
            </span>
            {page < totalPages ? (
              <Link className="text-link underline" href={href({ ...filter, page: page + 1 })}>
                Sledeća →
              </Link>
            ) : null}
          </nav>
        ) : null}
      </div>
    </div>
  );
}

export default function AdminSubscribersPage(props: PageProps<"/admin/pretplatnici">) {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl">{t.title}</h1>
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <SubscribersContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
