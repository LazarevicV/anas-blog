"use client";

import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { publicText } from "@/lib/i18n/sr/public";
import type { OrdleStats, TileState } from "@/lib/ordle/game";
import { cn } from "@/lib/utils";

const t = publicText.ordle;

export function tileStateClass(state: TileState): string {
  switch (state) {
    case "correct":
      return "border-success bg-success text-white dark:text-snow";
    case "present":
      return "border-warning bg-warning text-white dark:text-snow";
    case "absent":
      return "border-border bg-muted text-muted-foreground";
  }
}

function ExampleRow({ word, highlightIdx, state }: { word: string; highlightIdx: number; state: TileState }) {
  return (
    <div className="flex gap-1.5" lang="nb" aria-hidden="true">
      {[...word].map((ch, i) => (
        <span
          key={i}
          className={cn(
            "inline-flex size-9 items-center justify-center rounded-lg border-2 font-heading text-base font-semibold uppercase",
            i === highlightIdx ? tileStateClass(state) : "border-border bg-card text-foreground",
          )}
        >
          {ch}
        </span>
      ))}
    </div>
  );
}

export function OrdleHelpDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl text-fjord">{t.help.title}</DialogTitle>
          <DialogDescription>{t.help.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5 text-sm text-foreground">
          <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
            {t.help.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>

          <div className="space-y-3 border-t border-border pt-4">
            <p className="text-xs font-semibold tracking-[0.14em] text-fjord-soft uppercase">{t.help.legendTitle}</p>

            <div className="space-y-1.5">
              <ExampleRow word="fjord" highlightIdx={0} state="correct" />
              <p className="text-muted-foreground">{t.help.exampleCorrect}</p>
            </div>

            <div className="space-y-1.5">
              <ExampleRow word="bøker" highlightIdx={1} state="present" />
              <p className="text-muted-foreground">{t.help.examplePresent}</p>
            </div>

            <div className="space-y-1.5">
              <ExampleRow word="kaffe" highlightIdx={0} state="absent" />
              <p className="text-muted-foreground">{t.help.exampleAbsent}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function OrdleStatsDialog({
  open,
  onOpenChange,
  stats,
  todayAttempts,
  canShare,
  onShare,
  countdown,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stats: OrdleStats;
  todayAttempts: number | null;
  canShare: boolean;
  onShare: () => void;
  countdown: string | null;
}) {
  const winRate = stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;
  const maxDist = Math.max(1, ...stats.distribution);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl text-fjord">{t.stats.title}</DialogTitle>
          <DialogDescription>{t.stats.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { label: t.stats.played, value: String(stats.played) },
              { label: t.stats.winRate, value: `${winRate}%` },
              { label: t.stats.currentStreak, value: String(stats.currentStreak) },
              { label: t.stats.maxStreak, value: String(stats.maxStreak) },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-border bg-muted/50 px-2 py-3">
                <p className="font-heading text-2xl text-fjord tabular-nums">{item.value}</p>
                <p className="mt-1 text-[11px] leading-tight text-muted-foreground">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold tracking-[0.14em] text-fjord-soft uppercase">{t.stats.distribution}</p>
            {stats.played === 0 ? (
              <p className="text-sm text-muted-foreground">{t.stats.noGames}</p>
            ) : (
              <ol className="space-y-1.5">
                {stats.distribution.map((count, i) => {
                  const attempt = i + 1;
                  const pct = count > 0 ? Math.max(10, Math.round((count / maxDist) * 100)) : 0;
                  const isToday = todayAttempts === attempt;
                  return (
                    <li key={attempt} className="flex items-center gap-2.5 text-sm">
                      <span className="w-3 font-mono text-xs text-muted-foreground tabular-nums">{attempt}</span>
                      <div className="flex-1">
                        <div
                          style={{ width: count > 0 ? `${pct}%` : "2rem" }}
                          className={cn(
                            "flex h-6 items-center justify-end rounded-md px-2 text-xs font-semibold tabular-nums transition-all",
                            isToday
                              ? "bg-success text-white dark:text-snow"
                              : count > 0
                                ? "bg-fjord/85 text-snow dark:bg-fjord/25 dark:text-fjord"
                                : "bg-muted text-muted-foreground",
                          )}
                        >
                          {count}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          {canShare ? (
            <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              {countdown ? (
                <div>
                  <p className="text-xs text-muted-foreground">{t.nextPuzzleIn}</p>
                  <p className="font-mono text-lg font-semibold text-fjord tabular-nums">{countdown}</p>
                </div>
              ) : null}
              <Button type="button" onClick={onShare} className="h-11 gap-2 sm:ml-auto">
                <Share2 className="size-4" aria-hidden="true" />
                {t.share}
              </Button>
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
