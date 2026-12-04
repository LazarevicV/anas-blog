import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/layout";
import { getCategories, getCategoryBySlug } from "@/lib/data";
import { publicText } from "@/lib/i18n/sr/public";
import { PageHeader } from "../../_components/page-header";
import { PaginatedPosts } from "../../_components/paginated-posts";
import { PostGridSkeleton } from "../../_components/post-grid-skeleton";

const t = publicText.category;
/** Cache Components zahteva bar jedan parametar; ako kategorija nema, ovaj vodi na 404. */
const PLACEHOLDER = "__placeholder__";

/**
 * params se namerno čita van <Suspense> (cela strana zavisi od sluga, nema smislene ljušture).
 * Nepostojeći slug: botovi (blokirajući render) dobijaju HTTP 404; browser dobija 404 stranu
 * sa <meta robots noindex> (status 200 zbog streaming-a). Pravi 404 i za browser zahteva proveru u proxy.ts.
 * Svi postojeći slugovi su prerenderovani (generateStaticParams).
 */
export const instant = false;

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.length > 0 ? categories.map((c) => ({ slug: c.slug })) : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/kategorije/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: publicText.notFound.taxonomyTitle, robots: { index: false } };
  return {
    title: category.name,
    description: category.description ?? t.metaDescription(category.name),
    alternates: { canonical: `/kategorije/${category.slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/kategorije/[slug]">) {
  const { slug } = await params;
  const category = slug === PLACEHOLDER ? null : await getCategoryBySlug(slug);
  if (!category) notFound();

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={category.name} description={category.description ?? undefined}>
        <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span className="tabular-nums">{publicText.blog.results(category.postCount)}</span>
          <span aria-hidden="true">·</span>
          <Link href="/kategorije" className="text-link underline-offset-4 hover:underline">
            {t.allCategories}
          </Link>
        </p>
      </PageHeader>
      <Container>
        <Suspense fallback={<PostGridSkeleton count={3} />}>
          <PaginatedPosts
            searchParams={searchParams}
            basePath={`/kategorije/${category.slug}`}
            category={category.slug}
            emptyText={t.empty}
          />
        </Suspense>
      </Container>
    </>
  );
}
