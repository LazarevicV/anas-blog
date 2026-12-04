"use client";

import { ArrowRight, BarChart3, CheckCircle2, Share2, Sparkles } from "lucide-react";
import Link from "next/link";
import { AudioButton } from "@/app/(public)/_components/audio-button";
import { Snowflake } from "@/components/nordic";
import { Button } from "@/components/ui/button";
import { publicText } from "@/lib/i18n/sr/public";
import type { OrdleReveal } from "@/lib/types";
import { cn } from "@/lib/utils";

const t = publicText.ordle;
const wt = publicText.word;

export function OrdleRevealCard({
  reveal,
  won,
  attempts,
  countdown,
  onShare,
  onOpenStats,
}: {
  reveal: OrdleReveal;
  won: boolean;
  attempts: number;
  countdown: string | null;
  onShare: () => void;
  onOpenStats: () => void;
}) {
  const grammar = [reveal.partOfSpeech, reveal.gender].filter(Boolean).join(" · ");

  return (
    <section
      aria-labelledby="ordle-resenje"
      className="relative overflow-hidden rounded-3xl border border-border bg-card/90 p-6 shadow-lift backdrop-blur-sm sm:p-8"
    >
      <div className="bg-aurora absolute inset-x-0 top-0 h-1" aria-hidden="true" />
      <Snowflake className="absolute top-6 right-6 size-6 text-aurora-teal/70" />

      <div
        className={cn(
          "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold",
          won ? "bg-success/15 text-success" : "bg-muted text-muted-foreground",
        )}
      >
        {won ? <CheckCircle2 className="size-4" aria-hidden="true" /> : <Sparkles className="size-4" aria-hidden="true" />}
        <span>{won ? t.wonTitle(attempts) : t.lostTitle}</span>
      </div>

      {!won ? <p className="mt-3 text-sm text-muted-foreground">{t.lostSubtitle}</p> : null}

      <div className="mt-4 flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 id="ordle-resenje" lang="nb" className="font-heading text-4xl leading-tight text-fjord sm:text-5xl">
            {reveal.word}
          </h2>
          {reveal.pronunciation ? (
            <p className="mt-1.5 font-mono text-sm text-muted-foreground">
              <span className="sr-only">{wt.pronunciation}: </span>
              <span lang="nb">{reveal.pronunciation}</span>
            </p>
          ) : null}
          {grammar ? <p className="mt-1 text-sm text-muted-foreground italic">{grammar}</p> : null}
        </div>
        {reveal.audioUrl ? <AudioButton src={reveal.audioUrl} word={reveal.word} className="mt-1" /> : null}
      </div>

      <dl className="mt-5 space-y-4">
        <div>
          <dt className="sr-only">{wt.translation}</dt>
          <dd className="font-heading text-2xl text-foreground">{reveal.translation}</dd>
        </div>

        {reveal.exampleNo ? (
          <div className="border-l-2 border-aurora-teal/60 pl-4">
            <dt className="sr-only">{wt.example}</dt>
            <dd>
              <p lang="nb" className="text-foreground italic">
                {reveal.exampleNo}
              </p>
              {reveal.exampleSr ? <p className="mt-1 text-muted-foreground">{reveal.exampleSr}</p> : null}
            </dd>
          </div>
        ) : null}

        {reveal.note ? (
          <div className="rounded-xl bg-muted/70 p-4 text-sm text-muted-foreground">
            <dt className="mb-1 font-semibold text-foreground">{wt.note}</dt>
            <dd>{reveal.note}</dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-5">
        <Button type="button" onClick={onShare} className="h-11 gap-2 px-5">
          <Share2 className="size-4" aria-hidden="true" />
          {t.share}
        </Button>
        <Button type="button" variant="outline" onClick={onOpenStats} className="h-11 gap-2">
          <BarChart3 className="size-4" aria-hidden="true" />
          {t.statsButton}
        </Button>
        <Link
          href="/rec-dana"
          className="group ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm font-medium text-link underline-offset-4 hover:underline"
        >
          {t.toWordOfDay}
          <ArrowRight
            className="size-4 transition-transform duration-200 ease-(--ease-nordic) group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>

      {countdown ? (
        <p className="mt-4 text-xs text-muted-foreground">
          {t.nextPuzzleIn}: <span className="font-mono font-semibold text-fjord tabular-nums">{countdown}</span>
        </p>
      ) : null}
    </section>
  );
}
