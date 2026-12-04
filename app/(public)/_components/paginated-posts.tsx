import { listPosts } from "@/lib/data";
import { publicText } from "@/lib/i18n/sr/public";
import { EmptyState } from "./empty-state";
import { pageHref, PaginationNav, parsePage } from "./pagination-nav";
import { PostGrid } from "./post-grid";

type SearchParams = Record<string, string | string[] | undefined>;

/**
 * Lista tekstova jedne kategorije ili oznake sa paginacijom (?strana=).
 * Čita searchParams, pa je pozivalac MORA omotati u <Suspense>.
 */
export async function PaginatedPosts({
  searchParams,
  basePath,
  category,
  tag,
  emptyText,
}: {
  searchParams: Promise<SearchParams>;
  basePath: string;
  category?: string;
  tag?: string;
  emptyText: string;
}) {
  const page = parsePage((await searchParams).strana);
  const result = await listPosts({ page, category, tag });

  if (result.items.length === 0) {
    return result.total > 0 ? (
      <EmptyState title={emptyText} action={{ href: pageHref(basePath, {}, 1), label: publicText.pagination.page(1) }} />
    ) : (
      <EmptyState title={emptyText} action={{ href: "/blog", label: publicText.notFound.toBlog }} />
    );
  }

  return (
    <>
      <PostGrid posts={result.items} headingLevel="h2" priorityCount={3} />
      <PaginationNav page={result.page} totalPages={result.totalPages} basePath={basePath} />
    </>
  );
}
