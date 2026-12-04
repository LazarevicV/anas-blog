import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Snowflake } from "@/components/nordic";
import { publicText } from "@/lib/i18n/sr/public";
import { dateKeyToDbDate, formatDate } from "@/lib/time";
import type { WordOfTheDayItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AudioButton } from "./audio-button";

const t = publicText.word;

function Grammar({ word }: { word: WordOfTheDayItem }) {
  const parts = [word.partOfSpeech, word.gender].filter(Boolean);
  if (parts.length === 0) return null;
  return <p className="text-sm text-muted-foreground italic">{parts.join(" · ")}</p>;
}

/**
 * Widget „Reč dana" (Dagens ord). Norveški tekst je obeležen sa lang="nb".
 * variant: "feature" (početna, istaknuto, sa linkom na arhivu), "hero" (vrh strane /rec-dana).
 */
export function WordCard({
  word,
  variant = "feature",
  headingLevel = "h2",
  className,
}: {
  word: WordOfTheDayItem;
  variant?: "feature" | "hero";
  headingLevel?: "h2" | "h3";
  className?: string;
}) {
  const Heading = headingLevel;
  const hero = variant === "hero";
  const labelId = `rec-dana-${word.id}`;
  return (
    <section
      aria-labelledby={labelId}
      className={cn(
        "relative overflow-hidden rounded-3xl border border-border bg-card/85 shadow-lift backdrop-blur-sm",
        hero ? "p-6 sm:p-10" : "p-6 sm:p-8",
        className,
      )}
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-aurora" aria-hidden="true" />
      <Snowflake className="absolute top-6 right-6 size-6 text-aurora-teal/70" />

      <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-fjord-soft uppercase">
        <span lang="nb">{t.eyebrow}</span>
        <span aria-hidden="true">·</span>
        <span>{t.title}</span>
      </p>

      <div className="mt-4 flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <Heading
            id={labelId}
            lang="nb"
            className={cn("leading-tight break-words hyphens-auto text-fjord", hero ? "text-4xl sm:text-6xl" : "text-4xl sm:text-5xl")}
          >
            {word.word}
          </Heading>
          <p className="mt-2 font-mono text-sm text-muted-foreground">
            <span className="sr-only">{t.pronunciation}: </span>
            <span lang="nb">{word.pronunciation}</span>
          </p>
          <Grammar word={word} />
        </div>
        {word.audioUrl ? <AudioButton src={word.audioUrl} word={word.word} className="mt-2" /> : null}
      </div>

      <dl className={cn("mt-6 space-y-4", hero && "sm:text-lg")}>
        <div>
          <dt className="sr-only">{t.translation}</dt>
          <dd className="font-heading text-2xl text-foreground">{word.translation}</dd>
        </div>
        <div className="border-l-2 border-aurora-teal/60 pl-4">
          <dt className="sr-only">{t.example}</dt>
          <dd>
            <p lang="nb" className="text-foreground italic">
              {word.exampleNo}
            </p>
            <p className="mt-1 text-muted-foreground">{word.exampleSr}</p>
          </dd>
        </div>
        {word.note ? (
          <div className="rounded-xl bg-muted/70 p-4 text-sm text-muted-foreground">
            <dt className="mb-1 font-semibold text-foreground">{t.note}</dt>
            <dd>{word.note}</dd>
          </div>
        ) : null}
      </dl>

      {variant === "feature" ? (
        <Link
          href="/rec-dana"
          className="group mt-6 inline-flex min-h-11 items-center gap-1.5 rounded-md text-link underline-offset-4 hover:underline"
        >
          {t.more}
          <ArrowRight
            className="size-4 transition-transform duration-200 ease-(--ease-nordic) group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      ) : null}
    </section>
  );
}

/** Kompaktna stavka arhive reči. */
export function WordArchiveItem({ word }: { word: WordOfTheDayItem }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-soft">
      {word.featuredOn ? (
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          <time dateTime={word.featuredOn}>{formatDate(dateKeyToDbDate(word.featuredOn))}</time>
        </p>
      ) : null}
      <div className="mt-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 lang="nb" className="text-2xl break-words hyphens-auto text-fjord">
            {word.word}
          </h3>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">
            <span className="sr-only">{t.pronunciation}: </span>
            <span lang="nb">{word.pronunciation}</span>
          </p>
        </div>
        {word.audioUrl ? <AudioButton src={word.audioUrl} word={word.word} /> : null}
      </div>
      <p className="mt-3 font-medium text-foreground">{word.translation}</p>
      <Grammar word={word} />
      <p lang="nb" className="mt-3 text-sm text-foreground/90 italic">
        {word.exampleNo}
      </p>
      <p className="mt-0.5 text-sm text-muted-foreground">{word.exampleSr}</p>
    </article>
  );
}
