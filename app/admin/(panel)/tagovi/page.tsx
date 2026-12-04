import { ExternalLink, Search, Tags } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { z } from "zod";
import { AdminPageHeader } from "@/components/admin";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete";
import { TaxonomyDialog } from "@/components/admin/taxonomy-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth";
import { db, type Prisma } from "@/lib/db";
import { deleteTagAction, saveTagAction } from "./actions";

export const metadata: Metadata = { title: "Tagovi" };

const PAGE_SIZE = 50;
const querySchema = z.object({
  q: z.string().trim().max(100).catch("").default(""),
  page: z.coerce.number().int().min(1).max(10_000).catch(1).default(1),
});

const postCount = (n: number) => (n === 1 ? "1 tekst" : `${n} tekstova`);

async function TagList({ searchParams }: { searchParams: PageProps<"/admin/tagovi">["searchParams"] }) {
  await requireAdmin();
  const { q, page } = querySchema.parse(await searchParams);
  const where: Prisma.TagWhereInput = q
    ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { slug: { contains: q, mode: "insensitive" } }] }
    : {};
  const [total, tags] = await Promise.all([
    db.tag.count({ where }),
    db.tag.findMany({
      where,
      orderBy: { name: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: { id: true, name: true, slug: true, _count: { select: { posts: true } } },
    }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <form role="search" action="/admin/tagovi" className="mb-6 flex gap-2 sm:max-w-md">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Pretraga tagova"
            aria-label="Pretraga tagova"
            className="h-10 pl-9"
          />
        </div>
        <Button type="submit" variant="outline" className="h-10">
          Traži
        </Button>
      </form>

      {tags.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <Tags className="mx-auto size-8 text-muted-foreground" aria-hidden />
          <p className="mt-3 text-muted-foreground">{q ? `Nema tagova za „${q}“.` : "Još nema tagova."}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-soft">
          <ul className="divide-y">
            {tags.map((t) => (
              <li key={t.id} className="flex items-center gap-4 px-4 py-2.5 md:px-5">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">#{t.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    /tagovi/{t.slug} · {postCount(t._count.posts)}
                  </p>
                </div>
                <div className="flex items-center gap-0.5">
                  {t._count.posts > 0 ? (
                    <Button asChild variant="ghost" size="icon" className="size-10">
                      <Link href={`/tagovi/${t.slug}`} target="_blank" aria-label={`Prikaži #${t.name} na sajtu`}>
                        <ExternalLink />
                      </Link>
                    </Button>
                  ) : null}
                  <TaxonomyDialog kind="tag" initial={{ id: t.id, name: t.name, slug: t.slug }} save={saveTagAction} />
                  <ConfirmDeleteButton
                    label={`Obriši tag #${t.name}`}
                    title="Obrisati tag?"
                    description={
                      t._count.posts > 0
                        ? `#${t.name} će biti uklonjen sa ${t._count.posts === 1 ? "1 teksta" : `${t._count.posts} tekstova`}. Tekstovi se ne brišu.`
                        : `#${t.name} će biti obrisan.`
                    }
                    action={deleteTagAction.bind(null, t.id)}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      <AdminPagination page={page} totalPages={totalPages} basePath="/admin/tagovi" params={{ q: q || undefined }} />
    </>
  );
}

export default function TagsPage(props: PageProps<"/admin/tagovi">) {
  return (
    <>
      <AdminPageHeader
        title="Tagovi"
        description="Ključne reči za povezivanje tekstova. Novi tag možete napraviti i direktno iz forme teksta."
        actions={<TaxonomyDialog kind="tag" save={saveTagAction} />}
      />
      <Suspense
        fallback={
          <div className="space-y-3" aria-busy="true">
            <Skeleton className="h-10 w-full sm:max-w-md" />
            <Skeleton className="h-80 w-full" />
          </div>
        }
      >
        <TagList searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
