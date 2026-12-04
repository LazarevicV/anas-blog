import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/layout";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getWordOfToday, listPastWords } from "@/lib/data";
import { t as common } from "@/lib/i18n";
import { publicText } from "@/lib/i18n/sr/public";
import { EmptyState } from "../_components/empty-state";
import { PageHeader } from "../_components/page-header";
import { PaginationNav, parsePage } from "../_components/pagination-nav";
import { WordArchiveItem, WordCard } from "../_components/word-card";

const t = publicText.word;
const ARCHIVE_PAGE_SIZE = 12;

export const metadata: Metadata = {
  title: t.title,
  description: t.metaDescription,
  alternates: { canonical: "/rec-dana" },
};

export default async function WordOfTheDayPage({ searchParams }: PageProps<"/rec-dana">) {
  const word = await getWordOfToday();

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} eyebrowLang="nb" title={t.title} description={t.intro} />
      <Container className="space-y-20">
        <section aria-label={t.today}>
          {word ? (
            <Reveal className="mx-auto max-w-3xl">
              <WordCard word={word} variant="hero" headingLevel="h2" />
            </Reveal>
          ) : (
            <EmptyState title={t.none} />
          )}
        </section>

        <Reveal className="mx-auto max-w-3xl">
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-card/80 p-5 shadow-soft sm:flex-row sm:items-center sm:p-6">
            <div>
              <p lang="nb" className="text-xs font-semibold tracking-[0.14em] text-fjord-soft uppercase">
                {t.ordleCtaEyebrow}
              </p>
              <h2 className="mt-1 font-heading text-xl text-fjord">{t.ordleCtaTitle}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t.ordleCtaText}</p>
            </div>
            <Button asChild className="h-11 shrink-0 px-5">
              <Link href="/ordle">
                {t.ordleCtaButton}
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </Reveal>

        <section aria-labelledby="arhiva">
          <div className="aurora-rule mb-4" aria-hidden="true" />
          <h2 id="arhiva" className="text-3xl text-fjord">
            {t.archive}
          </h2>
          <p className="mt-2 mb-8 text-muted-foreground">{t.archiveText}</p>
          <Suspense fallback={<ArchiveSkeleton />}>
            <Archive searchParams={searchParams} excludeId={word?.id} />
          </Suspense>
        </section>
      </Container>
    </>
  );
}

async function Archive({
  searchParams,
  excludeId,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  excludeId?: string;
}) {
  const page = parsePage((await searchParams).strana);
  const result = await listPastWords(page, ARCHIVE_PAGE_SIZE);
  const items = result.items.filter((w) => w.id !== excludeId);

  if (items.length === 0) return <EmptyState title={t.archiveEmpty} />;

  return (
    <>
      <Stagger as="ul" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((w) => (
          <StaggerItem as="li" key={w.id} className="h-full">
            <WordArchiveItem word={w} />
          </StaggerItem>
        ))}
      </Stagger>
      <PaginationNav page={result.page} totalPages={result.totalPages} basePath="/rec-dana" />
    </>
  );
}

function ArchiveSkeleton() {
  return (
    <div role="status" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <span className="sr-only">{common.common.common.loading}</span>
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} aria-hidden="true" className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-full" />
        </div>
      ))}
    </div>
  );
}
