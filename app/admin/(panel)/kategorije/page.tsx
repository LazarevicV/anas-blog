import { ExternalLink, FolderTree } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete";
import { TaxonomyDialog } from "@/components/admin/taxonomy-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { deleteCategoryAction, saveCategoryAction } from "./actions";

export const metadata: Metadata = { title: "Kategorije" };

const postCount = (n: number) => (n === 1 ? "1 tekst" : `${n} tekstova`);

async function CategoryList() {
  await requireAdmin();
  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      sortOrder: true,
      _count: { select: { posts: true } },
    },
  });

  if (categories.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-10 text-center">
        <FolderTree className="mx-auto size-8 text-muted-foreground" aria-hidden />
        <p className="mt-3 text-muted-foreground">Još nema kategorija.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-soft">
      <div className="hidden grid-cols-[4rem_minmax(0,1fr)_8rem_8.5rem] gap-4 border-b px-5 py-3 text-xs font-medium tracking-wide text-muted-foreground uppercase md:grid">
        <span>Redosled</span>
        <span>Naziv</span>
        <span className="text-right">Tekstovi</span>
        <span className="sr-only">Akcije</span>
      </div>
      <ul className="divide-y">
        {categories.map((c) => (
          <li
            key={c.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3 md:grid-cols-[4rem_minmax(0,1fr)_8rem_8.5rem] md:px-5"
          >
            <span className="hidden text-sm text-muted-foreground tabular-nums md:block">{c.sortOrder}</span>
            <div className="min-w-0">
              <p className="font-medium">{c.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                /kategorije/{c.slug}
                <span className="md:hidden"> · {postCount(c._count.posts)}</span>
              </p>
              {c.description ? (
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
              ) : null}
            </div>
            <p className="hidden text-right text-sm text-muted-foreground tabular-nums md:block">
              {c._count.posts}
            </p>
            <div className="flex items-center justify-end gap-0.5">
              <Button asChild variant="ghost" size="icon" className="size-10">
                <Link href={`/kategorije/${c.slug}`} target="_blank" aria-label={`Prikaži „${c.name}“ na sajtu`}>
                  <ExternalLink />
                </Link>
              </Button>
              <TaxonomyDialog kind="category" initial={c} save={saveCategoryAction} />
              <ConfirmDeleteButton
                label={`Obriši kategoriju „${c.name}“`}
                title="Obrisati kategoriju?"
                description={
                  c._count.posts > 0
                    ? `„${c.name}“ će biti obrisana. ${postCount(c._count.posts)} ostaje bez kategorije (tekstovi se ne brišu).`
                    : `„${c.name}“ će biti obrisana.`
                }
                action={deleteCategoryAction.bind(null, c.id)}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <>
      <AdminPageHeader
        title="Kategorije"
        description="Glavne teme bloga. Svaki tekst može imati jednu kategoriju."
        actions={<TaxonomyDialog kind="category" save={saveCategoryAction} />}
      />
      <Suspense fallback={<Skeleton className="h-80 w-full" />}>
        <CategoryList />
      </Suspense>
    </>
  );
}
