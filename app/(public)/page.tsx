import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { NewsletterForm } from "@/components/community";
import { Container } from "@/components/layout";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { AuroraBackground } from "@/components/nordic";
import { Button } from "@/components/ui/button";
import { getCategories, getFeaturedPosts, getLatestPosts, getWordOfToday } from "@/lib/data";
import { publicText } from "@/lib/i18n/sr/public";
import { siteConfig } from "@/lib/site-config";
import { PostCard } from "./_components/post-card";
import { PostGrid } from "./_components/post-grid";
import { SectionHeading } from "./_components/section-heading";
import { WordCard } from "./_components/word-card";

const t = publicText.home;

export const metadata: Metadata = {
  title: { absolute: `${siteConfig.name} · ${t.metaTitle}` },
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [featured, word, categories] = await Promise.all([getFeaturedPosts(3), getWordOfToday(), getCategories()]);
  const latest = await getLatestPosts(6, featured.map((p) => p.id));
  const [lead, ...restFeatured] = featured;

  return (
    <>
      {/* Hero */}
      <section aria-labelledby="hero-naslov" className="relative isolate overflow-hidden">
        <AuroraBackground />
        <Container className="grid grid-cols-1 gap-12 pt-16 pb-20 sm:pt-24 sm:pb-28 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
          <div>
            <p lang="nb" className="text-sm font-semibold tracking-[0.16em] text-fjord-soft uppercase">
              {t.heroEyebrow}
            </p>
            <h1 id="hero-naslov" className="mt-4 text-5xl leading-[1.05] text-fjord sm:text-6xl lg:text-7xl">
              {siteConfig.name}
            </h1>
            <p className="mt-6 max-w-prose text-lg text-muted-foreground sm:text-xl">{siteConfig.tagline}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-11 px-5 text-base">
                <Link href="/blog">
                  {t.heroCta}
                  <ArrowRight data-icon="inline-end" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-11 px-5 text-base">
                <Link href="/rec-dana">{t.heroSecondaryCta}</Link>
              </Button>
            </div>
          </div>
          {word ? (
            <Reveal delay={0.1}>
              <WordCard word={word} />
            </Reveal>
          ) : null}
        </Container>
      </section>

      {/* Izdvojeno */}
      {lead ? (
        <section aria-labelledby="izdvojeno" className="py-12 sm:py-16">
          <Container>
            <SectionHeading id="izdvojeno" title={t.featuredTitle} text={t.featuredText} />
            <Stagger className="grid gap-6 lg:grid-cols-3">
              <StaggerItem className="lg:col-span-2 lg:row-span-2">
                <PostCard post={lead} size="large" priority />
              </StaggerItem>
              {restFeatured.map((post) => (
                <StaggerItem key={post.id}>
                  <PostCard post={post} />
                </StaggerItem>
              ))}
            </Stagger>
          </Container>
        </section>
      ) : null}

      {/* Najnovije */}
      {latest.length > 0 ? (
        <section aria-labelledby="najnovije" className="py-12 sm:py-16">
          <Container>
            <SectionHeading
              id="najnovije"
              title={t.latestTitle}
              text={t.latestText}
              link={{ href: "/blog", label: t.allPosts }}
            />
            <PostGrid posts={latest} />
          </Container>
        </section>
      ) : null}

      {/* Teme */}
      {categories.length > 0 ? (
        <section aria-labelledby="teme" className="py-12 sm:py-16">
          <Container>
            <SectionHeading id="teme" title={t.categoriesTitle} text={t.categoriesText} />
            <Stagger as="ul" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((c) => (
                <StaggerItem as="li" key={c.id}>
                  <Link
                    href={`/kategorije/${c.slug}`}
                    className="group relative flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-soft transition-[box-shadow,transform] duration-300 ease-(--ease-nordic) hover:-translate-y-0.5 hover:shadow-lift"
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-heading text-xl text-fjord">{c.name}</span>
                      <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                        {publicText.blog.results(c.postCount)}
                      </span>
                    </span>
                    {c.description ? (
                      <span className="mt-2 line-clamp-3 text-sm text-muted-foreground">{c.description}</span>
                    ) : null}
                    <span
                      aria-hidden="true"
                      className="mt-4 h-0.5 w-8 origin-left rounded-full bg-aurora transition-transform duration-300 ease-(--ease-nordic) group-hover:scale-x-[2.5]"
                    />
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          </Container>
        </section>
      ) : null}

      {/* Newsletter */}
      <section aria-labelledby="pismo" className="pt-12 sm:pt-16">
        <Container>
          <Reveal className="relative isolate overflow-hidden rounded-3xl border border-border bg-mist/50 px-6 py-12 text-center sm:px-12 sm:py-16 dark:bg-mist/70">
            <AuroraBackground intensity="subtle" />
            <h2 id="pismo" className="text-3xl text-fjord sm:text-4xl">
              {t.newsletterTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">{t.newsletterText}</p>
            <NewsletterForm variant="hero" source="home" className="mx-auto mt-8 max-w-lg text-left" />
          </Reveal>
        </Container>
      </section>
    </>
  );
}
