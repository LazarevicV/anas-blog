import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/layout";
import { getCategories, getTags, listPosts } from "@/lib/data";
import { publicText } from "@/lib/i18n/sr/public";
import { EmptyState } from "../_components/empty-state";
import { PageHeader } from "../_components/page-header";
import { pageHref, PaginationNav, parsePage } from "../_components/pagination-nav";
import { PostGrid } from "../_components/post-grid";
import { PostGridSkeleton } from "../_components/post-grid-skeleton";
import { ActiveFilters, BlogFilters, type BlogQuery } from "./_components/filters";
import { SEARCH_MAX_LENGTH, SearchForm } from "./_components/search-form";

const t = publicText.blog;

export const metadata: Metadata = {
  title: t.title,
  description: t.description,
  alternates: { canonical: "/blog" },
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  const v = Array.isArray(value) ? value[0] : value;
  const trimmed = v?.trim();
  return trimmed ? trimmed : undefined;
}

export default function BlogPage({ searchParams }: PageProps<"/blog">) {
  return (
    <>
      <PageHeader title={t.title} description={t.description} />
      <Container>
        {/* searchParams su podaci iz zahteva → sve što zavisi od njih je u Suspense granici */}
        <Suspense
          fallback={
            <div className="space-y-10">
              <SearchForm />
              <PostGridSkeleton />
            </div>
          }
        >
          <BlogResults searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}

async function BlogResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const query: BlogQuery = {
    q: first(sp.q)?.slice(0, SEARCH_MAX_LENGTH),
    kategorija: first(sp.kategorija),
    tag: first(sp.tag),
  };
  const page = parsePage(sp.strana);

  const [result, categories, tags] = await Promise.all([
    listPosts({ page, category: query.kategorija, tag: query.tag, q: query.q }),
    getCategories(),
    getTags(),
  ]);

  const categoryName = categories.find((c) => c.slug === query.kategorija)?.name;
  const tagName = tags.find((x) => x.slug === query.tag)?.name;
  const hasFilters = Boolean(query.q || query.kategorija || query.tag);
  const outOfRange = result.total > 0 && page > result.totalPages;

  return (
    <div className="space-y-10">
      <div className="space-y-6">
        <SearchForm q={query.q} category={query.kategorija} tag={query.tag} />
        <BlogFilters query={query} categories={categories} tags={tags} />
      </div>

      <section aria-label={t.title} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
          <p role="status" className="text-sm font-medium text-muted-foreground tabular-nums">
            {t.results(result.total)}
          </p>
          <ActiveFilters query={query} categoryName={categoryName} tagName={tagName} />
        </div>

        {result.items.length > 0 ? (
          <>
            <PostGrid posts={result.items} headingLevel="h2" priorityCount={3} />
            <PaginationNav
              page={result.page}
              totalPages={result.totalPages}
              basePath="/blog"
              query={{ q: query.q, kategorija: query.kategorija, tag: query.tag }}
            />
          </>
        ) : outOfRange ? (
          <EmptyState
            title={t.emptyTitle}
            action={{
              href: pageHref("/blog", { q: query.q, kategorija: query.kategorija, tag: query.tag }, 1),
              label: publicText.pagination.page(1),
            }}
          />
        ) : hasFilters ? (
          <EmptyState title={t.emptyTitle} text={t.emptyText} action={{ href: "/blog", label: t.clearAll }} />
        ) : (
          <EmptyState title={t.emptyNoPosts} />
        )}
      </section>
    </div>
  );
}
