import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CommentsSection, NewsletterForm } from "@/components/community";
import { PostContent } from "@/components/editor/post-content";
import { Container } from "@/components/layout";
import { Reveal } from "@/components/motion";
import { AuroraBackground } from "@/components/nordic";
import { getPostBySlug, getRelatedPosts, listPublishedSlugs } from "@/lib/data";
import { publicText } from "@/lib/i18n/sr/public";
import { siteConfig } from "@/lib/site-config";
import { belgradeDateKey, formatDate, toIsoString } from "@/lib/time";
import type { PostDetail } from "@/lib/types";
import { absoluteUrl } from "@/lib/utils";
import { JsonLd } from "../../_components/json-ld";
import { PostGrid } from "../../_components/post-grid";
import { PostMeta } from "../../_components/post-meta";
import { CategoryLink, TagList } from "../../_components/taxonomy-links";
import { ReadingProgress } from "./_components/reading-progress";
import { ShareButtons } from "./_components/share-buttons";
import { TocDesktop, TocMobile } from "./_components/table-of-contents";
import { ViewTracker } from "./_components/view-tracker";

const t = publicText.post;
/** Cache Components zahteva bar jedan parametar; ako tekstova nema, ovaj vodi na 404. */
const PLACEHOLDER = "__placeholder__";

/**
 * params se namerno čita van <Suspense> (cela strana zavisi od sluga, nema smislene ljušture).
 * Nepostojeći slug: botovi (blokirajući render) dobijaju HTTP 404; browser dobija 404 stranu
 * sa <meta robots noindex> (status 200 zbog streaming-a). Pravi 404 i za browser zahteva proveru u proxy.ts.
 * Svi postojeći slugovi su prerenderovani (generateStaticParams).
 */
export const instant = false;
const CONTENT_ID = "tekst";

export async function generateStaticParams() {
  const slugs = await listPublishedSlugs();
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: PLACEHOLDER }];
}

async function loadPost(slug: string): Promise<PostDetail | null> {
  return slug === PLACEHOLDER ? null : getPostBySlug(slug);
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await loadPost((await params).slug);
  if (!post) return { title: publicText.notFound.postTitle, robots: { index: false } };

  const title = post.seoTitle?.trim() || post.title;
  const description = post.seoDescription?.trim() || post.excerpt || siteConfig.description;
  const path = `/blog/${post.slug}`;
  const authorName = post.author.name ?? siteConfig.author.name;
  return {
    title,
    description,
    authors: [{ name: authorName }],
    alternates: { canonical: post.canonicalUrl?.trim() || path },
    robots: post.noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "article",
      url: path,
      title,
      description,
      siteName: siteConfig.name,
      locale: "sr_RS",
      publishedTime: toIsoString(post.publishedAt),
      modifiedTime: toIsoString(post.updatedAt),
      authors: [authorName],
      section: post.category?.name,
      tags: post.tags.map((tag) => tag.name),
      // Slika: opengraph-image.tsx u ovom folderu (podagent 4) ima prednost nad ovim podešavanjem.
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

function articleJsonLd(post: PostDetail): Record<string, unknown> {
  const url = absoluteUrl(`/blog/${post.slug}`);
  const author = { "@type": "Person", name: post.author.name ?? siteConfig.author.name, url: absoluteUrl("/o-meni") };
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.seoTitle?.trim() || post.title,
    description: post.seoDescription?.trim() || post.excerpt,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    datePublished: toIsoString(post.publishedAt),
    dateModified: toIsoString(post.updatedAt),
    inLanguage: siteConfig.locale,
    wordCount: post.wordCount,
    timeRequired: `PT${post.readingTimeMin}M`,
    ...(post.coverImage
      ? {
          image: {
            "@type": "ImageObject",
            url: post.coverImage.url,
            width: post.coverImage.width,
            height: post.coverImage.height,
          },
        }
      : {}),
    ...(post.category ? { articleSection: post.category.name } : {}),
    ...(post.tags.length > 0 ? { keywords: post.tags.map((tag) => tag.name).join(", ") } : {}),
    author,
    publisher: { "@type": "Person", name: siteConfig.author.name, url: absoluteUrl("/") },
    isPartOf: { "@type": "Blog", name: siteConfig.name, url: absoluteUrl("/") },
  };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = await loadPost((await params).slug);
  if (!post) notFound();

  const related = await getRelatedPosts(post.id, 3);
  const url = absoluteUrl(`/blog/${post.slug}`);
  const wasUpdated = belgradeDateKey(post.updatedAt) > belgradeDateKey(post.publishedAt);
  const hasToc = post.toc.length > 1;

  return (
    <>
      <JsonLd data={articleJsonLd(post)} />
      <ReadingProgress targetId={CONTENT_ID} />
      <ViewTracker postId={post.id} />

      <article className="relative isolate">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-112">
          <AuroraBackground intensity="subtle" />
        </div>

        <Container className="pt-10 sm:pt-14 lg:grid lg:grid-cols-[minmax(0,1fr)_14rem] lg:gap-x-12 xl:gap-x-16">
          {/* Zaglavlje teksta */}
          <header className="mx-auto w-full max-w-prose lg:col-start-1">
            <Link
              href="/blog"
              className="group -ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft
                className="size-4 transition-transform duration-200 ease-(--ease-nordic) group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
              {t.backToBlog}
            </Link>
            {post.category ? (
              <div className="mt-6">
                <CategoryLink category={post.category} />
              </div>
            ) : null}
            <h1 className="mt-3 text-4xl leading-[1.1] text-fjord sm:text-5xl">{post.title}</h1>
            {post.excerpt ? <p className="mt-5 text-xl/relaxed text-muted-foreground">{post.excerpt}</p> : null}
            <div className="mt-6 flex flex-col gap-2 border-b border-border pb-6">
              <PostMeta publishedAt={post.publishedAt} readingTimeMin={post.readingTimeMin} />
              {wasUpdated ? (
                <p className="text-sm text-muted-foreground">
                  {t.updatedOn}: <time dateTime={toIsoString(post.updatedAt)}>{formatDate(post.updatedAt)}</time>
                </p>
              ) : null}
            </div>
          </header>

          {/* Naslovna slika */}
          {post.coverImage ? (
            <figure className="mt-8 lg:col-start-1">
              <div className="relative mx-auto aspect-[16/9] max-w-4xl overflow-hidden rounded-3xl bg-muted shadow-soft">
                <Image
                  src={post.coverImage.url}
                  alt={post.coverImage.alt}
                  fill
                  priority
                  sizes="(min-width: 1280px) 56rem, (min-width: 1024px) 70vw, 100vw"
                  placeholder={post.coverImage.blurDataUrl ? "blur" : "empty"}
                  blurDataURL={post.coverImage.blurDataUrl ?? undefined}
                  className="object-cover"
                />
              </div>
            </figure>
          ) : null}

          {/* Telo teksta */}
          <div className="mx-auto mt-8 w-full max-w-prose min-w-0 lg:col-start-1">
            {hasToc ? <TocMobile items={post.toc} className="mb-8 lg:hidden" /> : null}
            <div id={CONTENT_ID}>
              <PostContent html={post.contentHtml} />
            </div>

            <footer className="mt-12 space-y-8 border-t border-border pt-8">
              {post.tags.length > 0 ? (
                <div>
                  <h2 className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">{t.tags}</h2>
                  <TagList tags={post.tags} className="mt-3" />
                </div>
              ) : null}
              <ShareButtons url={url} title={post.title} />
            </footer>
          </div>

          {/* Sadržaj (desktop) */}
          {hasToc ? (
            <aside className="hidden lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:block lg:pt-28">
              <div className="sticky top-24 max-h-[calc(100dvh-8rem)] overflow-y-auto pb-4">
                <TocDesktop items={post.toc} />
              </div>
            </aside>
          ) : null}
        </Container>
      </article>

      {/* Povezani tekstovi */}
      {related.length > 0 ? (
        <section aria-labelledby="povezani" className="mt-20">
          <Container>
            <Reveal>
              <div className="aurora-rule mb-4" aria-hidden="true" />
              <h2 id="povezani" className="mb-8 text-3xl text-fjord">
                {t.related}
              </h2>
            </Reveal>
            <PostGrid posts={related} />
          </Container>
        </section>
      ) : null}

      {/* Newsletter */}
      <Container size="prose" className="mt-20">
        <Reveal className="rounded-3xl border border-border bg-mist/50 p-6 sm:p-8 dark:bg-mist/70">
          <h2 className="text-2xl text-fjord">{t.newsletterTitle}</h2>
          <p className="mt-2 text-muted-foreground">{t.newsletterText}</p>
          <NewsletterForm variant="inline" source="post" className="mt-6" />
        </Reveal>
      </Container>

      {/* Komentari (podagent 4); Suspense za slučaj da čitaju podatke iz zahteva */}
      <Container size="prose" className="mt-20">
        <Suspense fallback={null}>
          <CommentsSection postId={post.id} postSlug={post.slug} />
        </Suspense>
      </Container>
    </>
  );
}
