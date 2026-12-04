import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout";
import { Stagger, StaggerItem } from "@/components/motion";
import { getCategories } from "@/lib/data";
import { publicText } from "@/lib/i18n/sr/public";
import { EmptyState } from "../_components/empty-state";
import { PageHeader } from "../_components/page-header";

const t = publicText.category;

export const metadata: Metadata = {
  title: t.allCategories,
  description: publicText.home.categoriesText,
  alternates: { canonical: "/kategorije" },
};

export default async function CategoriesPage() {
  const categories = await getCategories();
  return (
    <>
      <PageHeader title={t.allCategories} description={publicText.home.categoriesText} />
      <Container>
        {categories.length === 0 ? (
          <EmptyState title={publicText.blog.emptyNoPosts} />
        ) : (
          <Stagger as="ul" className="grid gap-5 sm:grid-cols-2">
            {categories.map((c) => (
              <StaggerItem as="li" key={c.id}>
                <Link
                  href={`/kategorije/${c.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-soft transition-[box-shadow,transform] duration-300 ease-(--ease-nordic) hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-heading text-2xl text-fjord">{c.name}</span>
                    <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                      {publicText.blog.results(c.postCount)}
                    </span>
                  </span>
                  {c.description ? <span className="mt-2 text-muted-foreground">{c.description}</span> : null}
                  <span
                    aria-hidden="true"
                    className="mt-5 h-0.5 w-8 origin-left rounded-full bg-aurora transition-transform duration-300 ease-(--ease-nordic) group-hover:scale-x-[2.5]"
                  />
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </Container>
    </>
  );
}
