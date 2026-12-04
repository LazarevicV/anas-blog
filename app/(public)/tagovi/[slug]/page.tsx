import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/layout";
import { getTagBySlug, getTags } from "@/lib/data";
import { publicText } from "@/lib/i18n/sr/public";
import { PageHeader } from "../../_components/page-header";
import { PaginatedPosts } from "../../_components/paginated-posts";
import { PostGridSkeleton } from "../../_components/post-grid-skeleton";

const t = publicText.tag;
/** Cache Components zahteva bar jedan parametar; ako oznaka nema, ovaj vodi na 404. */
const PLACEHOLDER = "__placeholder__";

/**
 * params se namerno čita van <Suspense> (cela strana zavisi od sluga, nema smislene ljušture).
 * Nepostojeći slug: botovi (blokirajući render) dobijaju HTTP 404; browser dobija 404 stranu
 * sa <meta robots noindex> (status 200 zbog streaming-a). Pravi 404 i za browser zahteva proveru u proxy.ts.
 * Svi postojeći slugovi su prerenderovani (generateStaticParams).
 */
export const instant = false;

export async function generateStaticParams() {
  const tags = await getTags(true);
  return tags.length > 0 ? tags.map((tag) => ({ slug: tag.slug })) : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/tagovi/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const tag = await getTagBySlug(slug);
  if (!tag) return { title: publicText.notFound.taxonomyTitle, robots: { index: false } };
  return {
    title: t.metaTitle(tag.name),
    description: t.metaDescription(tag.name),
    alternates: { canonical: `/tagovi/${tag.slug}` },
    // Prazna oznaka nema sadržaj vredan indeksiranja
    robots: tag.postCount === 0 ? { index: false, follow: true } : undefined,
  };
}

export default async function TagPage({ params, searchParams }: PageProps<"/tagovi/[slug]">) {
  const { slug } = await params;
  const tag = slug === PLACEHOLDER ? null : await getTagBySlug(slug);
  if (!tag) notFound();

  return (
    <>
      <PageHeader
        eyebrow={t.eyebrow}
        title={
          <>
            <span aria-hidden="true" className="text-aurora">
              #
            </span>
            {tag.name}
          </>
        }
      >
        <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span className="tabular-nums">{publicText.blog.results(tag.postCount)}</span>
          <span aria-hidden="true">·</span>
          <Link href="/tagovi" className="text-link underline-offset-4 hover:underline">
            {publicText.blog.tagsTitle}
          </Link>
        </p>
      </PageHeader>
      <Container>
        <Suspense fallback={<PostGridSkeleton count={3} />}>
          <PaginatedPosts
            searchParams={searchParams}
            basePath={`/tagovi/${tag.slug}`}
            tag={tag.slug}
            emptyText={t.empty}
          />
        </Suspense>
      </Container>
    </>
  );
}
