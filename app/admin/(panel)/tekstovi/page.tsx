import { FilePlus2, Search, Star } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { PostStatusBadge } from "@/components/admin/post-status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { listAdminPosts } from "@/lib/admin/posts";
import { postListQuerySchema } from "@/lib/admin/validation";
import { requireAdmin } from "@/lib/auth";
import { isPostPublic } from "@/lib/data";
import { formatDate } from "@/lib/time";
import { cn } from "@/lib/utils";
import { PostRowActions } from "./_components/post-row-actions";

export const metadata: Metadata = { title: "Tekstovi" };

const FILTERS = [
  { value: "ALL", label: "Svi" },
  { value: "DRAFT", label: "Nacrti" },
  { value: "PUBLISHED", label: "Objavljeni" },
  { value: "SCHEDULED", label: "Zakazani" },
  { value: "ARCHIVED", label: "Arhiva" },
] as const;

async function PostList({ searchParams }: { searchParams: PageProps<"/admin/tekstovi">["searchParams"] }) {
  await requireAdmin();
  const { status, q, page } = postListQuerySchema.parse(await searchParams);
  const data = await listAdminPosts({ status, q, page });
  const now = new Date();
  const total = Object.values(data.byStatus).reduce((a, b) => a + b, 0);
  const filterHref = (s: string) => {
    const sp = new URLSearchParams();
    if (s !== "ALL") sp.set("status", s);
    if (q) sp.set("q", q);
    const qs = sp.toString();
    return qs ? `/admin/tekstovi?${qs}` : "/admin/tekstovi";
  };

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filter po statusu" className="-mx-1 overflow-x-auto px-1">
          <ul className="flex gap-1">
            {FILTERS.map((f) => {
              const count = f.value === "ALL" ? total : (data.byStatus[f.value] ?? 0);
              const active = status === f.value;
              return (
                <li key={f.value}>
                  <Link
                    href={filterHref(f.value)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm whitespace-nowrap transition-colors hover:bg-muted",
                      active && "bg-secondary font-medium text-secondary-foreground",
                    )}
                  >
                    {f.label}
                    <span className="text-xs text-muted-foreground tabular-nums">{count}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <form role="search" action="/admin/tekstovi" className="flex gap-2">
          {status !== "ALL" ? <input type="hidden" name="status" value={status} /> : null}
          <div className="relative flex-1 lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Pretraga po naslovu"
              aria-label="Pretraga po naslovu"
              className="h-10 pl-9"
            />
          </div>
          <Button type="submit" variant="outline" className="h-10">
            Traži
          </Button>
        </form>
      </div>

      {data.items.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <p className="text-muted-foreground">
            {q ? `Nema tekstova za „${q}".` : "Još nema tekstova u ovoj grupi."}
          </p>
          <Button asChild className="mt-4 h-10">
            <Link href="/admin/tekstovi/novi">
              <FilePlus2 /> Novi tekst
            </Link>
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-soft">
          <div className="hidden grid-cols-[minmax(0,1fr)_13rem_7rem_5rem_3rem] gap-4 border-b px-5 py-3 text-xs font-medium tracking-wide text-muted-foreground uppercase md:grid">
            <span>Naslov</span>
            <span>Status</span>
            <span>Izmenjeno</span>
            <span className="text-right">Pregledi</span>
            <span className="sr-only">Akcije</span>
          </div>
          <ul className="divide-y">
            {data.items.map((p) => (
              <li
                key={p.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3 md:grid-cols-[minmax(0,1fr)_13rem_7rem_5rem_3rem] md:px-5"
              >
                <div className="min-w-0">
                  <Link
                    href={`/admin/tekstovi/${p.id}`}
                    className="line-clamp-2 font-medium text-foreground hover:underline"
                  >
                    {p.featured ? (
                      <Star className="mr-1 inline size-3.5 fill-warning text-warning" aria-label="Izdvojen" />
                    ) : null}
                    {p.title || "(bez naslova)"}
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    /{p.slug}
                    {p.category ? ` · ${p.category.name}` : ""}
                  </p>
                </div>
                <div className="col-start-1 row-start-2 md:col-start-auto md:row-start-auto">
                  <PostStatusBadge status={p.status} publishedAt={p.publishedAt} now={now} compact />
                </div>
                <p className="hidden text-sm text-muted-foreground md:block">
                  <time dateTime={p.updatedAt.toISOString()}>{formatDate(p.updatedAt, "short")}</time>
                </p>
                <p className="hidden text-right text-sm text-muted-foreground tabular-nums md:block">{p.viewCount}</p>
                <div className="col-start-2 row-span-2 row-start-1 justify-self-end md:col-start-auto md:row-span-1 md:row-start-auto">
                  <PostRowActions
                    id={p.id}
                    title={p.title || "(bez naslova)"}
                    slug={p.slug}
                    isPublic={isPostPublic(p, now)}
                    comments={p._count.comments}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      <AdminPagination
        page={data.page}
        totalPages={data.totalPages}
        basePath="/admin/tekstovi"
        params={{ status: status === "ALL" ? undefined : status, q: q || undefined }}
      />
    </>
  );
}

export default function PostsPage(props: PageProps<"/admin/tekstovi">) {
  return (
    <>
      <AdminPageHeader
        title="Tekstovi"
        description="Nacrti, objavljeni, zakazani i arhivirani tekstovi."
        actions={
          <Button asChild className="h-11">
            <Link href="/admin/tekstovi/novi">
              <FilePlus2 /> Novi tekst
            </Link>
          </Button>
        }
      />
      <Suspense
        fallback={
          <div className="space-y-3" aria-busy="true">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-96 w-full" />
          </div>
        }
      >
        <PostList searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
