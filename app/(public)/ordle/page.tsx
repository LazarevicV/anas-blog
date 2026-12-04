import type { Metadata } from "next";
import { Container } from "@/components/layout";
import { Reveal } from "@/components/motion";
import { getPublicOrdleOfToday } from "@/lib/data";
import { publicText } from "@/lib/i18n/sr/public";
import { dateKeyToDbDate, formatDate } from "@/lib/time";
import { absoluteUrl } from "@/lib/utils";
import { EmptyState } from "../_components/empty-state";
import { PageHeader } from "../_components/page-header";
import { OrdleGame } from "./_components/ordle-game";

const t = publicText.ordle;

export const metadata: Metadata = {
  title: t.metaTitle,
  description: t.metaDescription,
  alternates: { canonical: "/ordle" },
};

export default async function OrdlePage() {
  const puzzle = await getPublicOrdleOfToday();

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} eyebrowLang="nb" title={t.title} description={t.intro} />
      <Container>
        {puzzle ? (
          <Reveal>
            <OrdleGame
              puzzle={puzzle}
              formattedDate={formatDate(dateKeyToDbDate(puzzle.dateKey), "long")}
              shareUrl={absoluteUrl("/ordle")}
            />
          </Reveal>
        ) : (
          <EmptyState title={t.none} />
        )}
      </Container>
    </>
  );
}
