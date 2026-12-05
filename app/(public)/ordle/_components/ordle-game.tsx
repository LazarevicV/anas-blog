"use client";

import { BarChart3, CornerDownLeft, Delete, HelpCircle, Keyboard, Lightbulb, Loader2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { publicText } from "@/lib/i18n/sr/public";
import {
  buildShareText,
  deriveKeyboardStates,
  EMPTY_ORDLE_STATS,
  isNorwegianLetter,
  normalizeNorwegianWord,
  NORWEGIAN_KEYBOARD_ROWS,
  ORDLE_HINT_UNLOCK_ATTEMPTS,
  ORDLE_TRANSLATION_UNLOCK_ATTEMPTS,
  updateOrdleStats,
  type EvaluatedGuess,
  type TileState,
} from "@/lib/ordle/game";
import type { PublicOrdlePuzzle } from "@/lib/types";
import { cn } from "@/lib/utils";
import { getOrdleHintAction, submitOrdleGuessAction } from "../actions";
import { OrdleHelpDialog, OrdleStatsDialog, tileStateClass } from "./ordle-dialogs";
import { OrdleRevealCard } from "./ordle-reveal-card";
import {
  EMPTY_SAVED_STATE,
  formatTimeUntilNextBelgradeDay,
  getOrdleStatsSnapshot,
  getSavedOrdleStateSnapshot,
  saveOrdleState,
  saveOrdleStats,
  subscribeOrdleStorage,
  type GameStatus,
} from "./ordle-storage";

const t = publicText.ordle;

function tileAriaState(state: TileState): string {
  if (state === "correct") return t.tileCorrect;
  if (state === "present") return t.tilePresent;
  return t.tileAbsent;
}

function keyStateClass(state?: TileState): string {
  switch (state) {
    case "correct":
      return "border-success bg-success text-white hover:bg-success/90 dark:text-snow";
    case "present":
      return "border-warning bg-warning text-white hover:bg-warning/90 dark:text-snow";
    case "absent":
      return "border-border/60 bg-muted/60 text-muted-foreground/75 hover:bg-muted";
    default:
      return "border-border bg-card text-foreground shadow-xs hover:bg-secondary";
  }
}

export function OrdleGame({
  puzzle,
  formattedDate,
  shareUrl,
}: {
  puzzle: PublicOrdlePuzzle;
  formattedDate: string;
  shareUrl: string;
}) {
  const saved = useSyncExternalStore(
    subscribeOrdleStorage,
    () => getSavedOrdleStateSnapshot(puzzle.id, puzzle.dateKey, puzzle.wordLength),
    () => EMPTY_SAVED_STATE,
  );
  const stats = useSyncExternalStore(subscribeOrdleStorage, getOrdleStatsSnapshot, () => EMPTY_ORDLE_STATS);

  const { guesses, status, hint, hintLevel, reveal } = saved;

  const [currentInput, setCurrentInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loadingHint, setLoadingHint] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [shakingRow, setShakingRow] = useState<number | null>(null);
  const [revealingRow, setRevealingRow] = useState<number | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [countdown, setCountdown] = useState<string | null>(null);
  const [inputFocused, setInputFocused] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shakeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const focusInput = useCallback(() => {
    if (status !== "playing") return;
    const el = inputRef.current;
    if (!el) return;
    el.focus();
    const len = el.value.length;
    try {
      el.setSelectionRange(len, len);
    } catch {
      // Neki mobilni browseri ne podržavaju setSelectionRange u svim stanjima.
    }
  }, [status]);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 2600);
  }, []);

  const triggerShake = useCallback((rowIdx: number) => {
    setShakingRow(rowIdx);
    if (shakeTimer.current) clearTimeout(shakeTimer.current);
    shakeTimer.current = setTimeout(() => setShakingRow(null), 360);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
      if (shakeTimer.current) clearTimeout(shakeTimer.current);
    };
  }, []);

  // Odbrojavanje do sledeće reči kad je igra završena ili je otvoren prozor statistike.
  useEffect(() => {
    if (status === "playing" && !statsOpen) return;
    const tick = () => setCountdown(formatTimeUntilNextBelgradeDay());
    const init = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(init);
      clearInterval(id);
    };
  }, [status, statsOpen]);

  const keyboardStates = useMemo(() => deriveKeyboardStates(guesses), [guesses]);

  const handleSubmit = useCallback(async () => {
    if (status !== "playing" || submitting) return;
    const chars = [...currentInput];
    if (chars.length < puzzle.wordLength) {
      triggerShake(guesses.length);
      showNotice(t.tooShort(puzzle.wordLength));
      return;
    }

    setSubmitting(true);
    setNotice(null);
    const attemptNumber = guesses.length + 1;

    try {
      const res = await submitOrdleGuessAction({
        puzzleId: puzzle.id,
        guess: currentInput,
        attempt: attemptNumber,
      });

      if (!res.ok) {
        triggerShake(guesses.length);
        showNotice(res.error);
        return;
      }

      const nextGuesses: EvaluatedGuess[] = [...guesses, { guess: res.data.guess, tiles: res.data.tiles }];
      const finished = res.data.solved || attemptNumber >= puzzle.maxAttempts;
      const nextStatus: GameStatus = finished ? (res.data.solved ? "won" : "lost") : "playing";

      setRevealingRow(guesses.length);
      setCurrentInput("");

      saveOrdleState({
        puzzleId: puzzle.id,
        dateKey: puzzle.dateKey,
        guesses: nextGuesses,
        status: nextStatus,
        hint,
        hintLevel,
        reveal: res.data.reveal ?? reveal,
      });

      if (finished) {
        inputRef.current?.blur();
        const updated = updateOrdleStats(stats, {
          dateKey: puzzle.dateKey,
          won: res.data.solved,
          attempts: attemptNumber,
        });
        saveOrdleStats(updated);
      }
    } catch {
      triggerShake(guesses.length);
      showNotice(t.genericError);
    } finally {
      setSubmitting(false);
    }
  }, [
    currentInput,
    guesses,
    hint,
    hintLevel,
    puzzle.dateKey,
    puzzle.id,
    puzzle.maxAttempts,
    puzzle.wordLength,
    reveal,
    showNotice,
    stats,
    status,
    submitting,
    triggerShake,
  ]);

  const handleKey = useCallback(
    (key: string) => {
      if (status !== "playing" || submitting) return;
      if (key === "ENTER") {
        void handleSubmit();
        return;
      }
      if (key === "BACKSPACE") {
        setCurrentInput((prev) => [...prev].slice(0, -1).join(""));
        return;
      }
      const normalized = normalizeNorwegianWord(key);
      if (!isNorwegianLetter(normalized)) return;
      setCurrentInput((prev) => {
        const chars = [...prev];
        if (chars.length >= puzzle.wordLength) return prev;
        return prev + normalized;
      });
    },
    [handleSubmit, puzzle.wordLength, status, submitting],
  );

  const handleNativeInputChange = useCallback(
    (rawValue: string) => {
      if (status !== "playing" || submitting) return;
      const normalized = normalizeNorwegianWord(rawValue);
      const validChars: string[] = [];
      let hadInvalid = false;

      for (const ch of normalized) {
        if (isNorwegianLetter(ch)) {
          if (validChars.length < puzzle.wordLength) validChars.push(ch);
        } else if (ch.trim() !== "") {
          hadInvalid = true;
        }
      }

      if (hadInvalid) showNotice(t.invalidChars);
      setCurrentInput(validChars.join(""));
    },
    [puzzle.wordLength, showNotice, status, submitting],
  );

  // Podrška za fizičku tastaturu.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (helpOpen || statsOpen || status !== "playing" || submitting) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) {
        return;
      }

      if (e.key === "Enter") {
        e.preventDefault();
        void handleSubmit();
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleKey("BACKSPACE");
      } else if (isNorwegianLetter(e.key)) {
        e.preventDefault();
        handleKey(e.key);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleKey, handleSubmit, helpOpen, statsOpen, status, submitting]);

  async function requestHint(level: 1 | 2) {
    if (loadingHint || status !== "playing") return;
    setLoadingHint(true);
    try {
      const res = await getOrdleHintAction({ puzzleId: puzzle.id, level });
      if (!res.ok) {
        showNotice(res.error);
        return;
      }
      saveOrdleState({
        puzzleId: puzzle.id,
        dateKey: puzzle.dateKey,
        guesses,
        status,
        hint: res.data,
        hintLevel: res.data.translation ? 2 : level,
        reveal,
      });
    } catch {
      showNotice(t.genericError);
    } finally {
      setLoadingHint(false);
    }
  }

  async function handleShare() {
    const text = buildShareText({
      editionNumber: puzzle.editionNumber,
      won: status === "won",
      guesses,
      maxAttempts: puzzle.maxAttempts,
      usedHint: hintLevel > 0,
      url: shareUrl,
    });

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: t.edition(puzzle.editionNumber), text });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      toast.success(t.copied);
    } catch {
      toast.error(t.copyFailed);
    }
  }

  const attemptsUsed = guesses.length;
  const remainingForHint = Math.max(0, ORDLE_HINT_UNLOCK_ATTEMPTS - attemptsUsed);
  const canRequestFirstHint = status === "playing" && hintLevel === 0 && remainingForHint === 0;
  const canRequestTranslationHint =
    status === "playing" &&
    hintLevel === 1 &&
    puzzle.hasCustomHint &&
    !hint?.translation &&
    attemptsUsed >= ORDLE_TRANSLATION_UNLOCK_ATTEMPTS;

  // Responsive širina table: veće pločice za 4–5 slova, prilagođene za 6–8 slova bez horizontalnog skrola.
  const boardMaxWidth =
    puzzle.wordLength <= 4
      ? "max-w-[16rem]"
      : puzzle.wordLength === 5
        ? "max-w-[20rem]"
        : puzzle.wordLength === 6
          ? "max-w-[23rem]"
          : "max-w-[27rem]";

  const tileTextClass =
    puzzle.wordLength <= 5
      ? "text-2xl sm:text-3xl"
      : puzzle.wordLength === 6
        ? "text-xl sm:text-2xl"
        : "text-lg sm:text-2xl";

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6">
      {/* Meta traka + dugmad za pravila i statistiku */}
      <div className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-card/75 px-4 py-2.5 shadow-soft backdrop-blur-sm">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
          <span className="font-heading font-semibold text-fjord">{t.edition(puzzle.editionNumber)}</span>
          <span aria-hidden="true" className="text-muted-foreground">
            ·
          </span>
          <span className="text-muted-foreground">{formattedDate}</span>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
            {t.lettersCount(puzzle.wordLength)}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-10"
            aria-label={t.helpButton}
            title={t.helpButton}
            onClick={() => setHelpOpen(true)}
          >
            <HelpCircle className="size-5" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-10"
            aria-label={t.statsButton}
            title={t.statsButton}
            onClick={() => setStatsOpen(true)}
          >
            <BarChart3 className="size-5" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Poruka greške / statusa */}
      <div role="status" aria-live="polite" className="flex min-h-8 items-center justify-center">
        {notice ? (
          <p className="rounded-full border border-warning/30 bg-warning/10 px-4 py-1 text-sm font-medium text-warning">
            {notice}
          </p>
        ) : null}
      </div>

      {/* Tabla (dodir otvara nativnu tastaturu na telefonu; nevidljivi input prati aktivan red) */}
      <div
        role="group"
        aria-label={t.boardLabel}
        onClick={status === "playing" ? focusInput : undefined}
        className={cn("relative grid w-full gap-2", boardMaxWidth, status === "playing" && "cursor-text")}
      >
        {status === "playing" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSubmit();
            }}
            style={{
              top: `${(guesses.length / puzzle.maxAttempts) * 100}%`,
              height: `${100 / puzzle.maxAttempts}%`,
            }}
            className="absolute inset-x-0 z-10"
          >
            <input
              ref={inputRef}
              type="text"
              name="ordle-guess"
              value={currentInput}
              readOnly={submitting}
              lang="nb"
              inputMode="text"
              enterKeyHint="send"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-label={t.inputLabel}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              onChange={(e) => handleNativeInputChange(e.target.value)}
              className="h-full w-full cursor-text bg-transparent text-base text-transparent caret-transparent opacity-0 outline-none"
            />
          </form>
        ) : null}

        {Array.from({ length: puzzle.maxAttempts }, (_, rowIdx) => {
          const evaluated = guesses[rowIdx];
          const isCurrent = rowIdx === guesses.length && status === "playing";
          const rowLetters = evaluated ? [...evaluated.guess] : isCurrent ? [...currentInput] : [];
          const isShaking = shakingRow === rowIdx;
          const isRevealing = revealingRow === rowIdx;
          const isWinningRow = status === "won" && rowIdx === guesses.length - 1;

          return (
            <div
              key={rowIdx}
              style={{ gridTemplateColumns: `repeat(${puzzle.wordLength}, minmax(0, 1fr))` }}
              className={cn("grid gap-1.5 sm:gap-2", isShaking && "animate-ordle-shake")}
            >
              {Array.from({ length: puzzle.wordLength }, (_, colIdx) => {
                const letter = rowLetters[colIdx] ?? "";
                const tileState = evaluated?.tiles[colIdx];
                const isActiveCell = isCurrent && colIdx === rowLetters.length;

                return (
                  <div
                    key={colIdx}
                    lang="nb"
                    aria-label={
                      letter
                        ? tileState
                          ? `${letter.toUpperCase()}, ${tileAriaState(tileState)}`
                          : letter.toUpperCase()
                        : undefined
                    }
                    style={
                      isRevealing || isWinningRow
                        ? { animationDelay: `${colIdx * (isWinningRow ? 70 : 85)}ms` }
                        : undefined
                    }
                    className={cn(
                      "flex aspect-square items-center justify-center rounded-xl border-2 font-heading font-semibold uppercase select-none transition-colors",
                      tileTextClass,
                      tileState
                        ? cn(tileStateClass(tileState), isRevealing && "animate-ordle-reveal")
                        : letter
                          ? "animate-ordle-pop border-fjord/55 bg-card text-fjord shadow-xs"
                          : isActiveCell
                            ? cn(
                                "border-aurora-teal/70 bg-card/90 text-foreground",
                                inputFocused && "border-aurora-teal ring-2 ring-aurora-teal/30",
                              )
                            : "border-border bg-card/45 text-foreground",
                      isWinningRow && "animate-ordle-win",
                    )}
                  >
                    {letter}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Mobilni podsetnik za otvaranje tastature telefona */}
      {status === "playing" && !inputFocused ? (
        <button
          type="button"
          onClick={focusInput}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-card/80 px-3.5 text-xs font-medium text-muted-foreground shadow-xs transition-colors hover:text-foreground sm:hidden"
        >
          <Keyboard className="size-3.5 text-aurora-teal" aria-hidden="true" />
          {t.tapToType}
        </button>
      ) : null}

      {/* Edukativna pomoć (samo tokom igre) */}
      {status === "playing" ? (
        <div className="w-full max-w-lg">
          {hint ? (
            <div className="rounded-2xl border border-aurora-teal/35 bg-card/85 p-4 text-sm shadow-soft">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-fjord-soft uppercase">
                    <Lightbulb className="size-3.5 text-aurora-teal" aria-hidden="true" />
                    {t.hintHeading}
                  </p>
                  {hint.partOfSpeech || hint.gender ? (
                    <p className="text-xs text-muted-foreground italic">
                      {[hint.partOfSpeech, hint.gender].filter(Boolean).join(" · ")}
                    </p>
                  ) : null}
                  {hint.hint ? <p className="text-foreground">{hint.hint}</p> : null}
                  {hint.translation ? (
                    <p className="text-foreground">
                      <span className="text-muted-foreground">{t.hintTranslationLabel}: </span>
                      <span className="font-medium">{hint.translation}</span>
                    </p>
                  ) : null}
                </div>
                {canRequestTranslationHint ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={loadingHint}
                    onClick={() => void requestHint(2)}
                    className="h-9 shrink-0"
                  >
                    {loadingHint ? <Loader2 className="size-3.5 animate-spin" /> : null}
                    {t.hintMoreButton}
                  </Button>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              {canRequestFirstHint ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={loadingHint}
                  onClick={() => void requestHint(1)}
                  className="h-10 gap-2 rounded-full px-4"
                >
                  {loadingHint ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Lightbulb className="size-4 text-aurora-teal" aria-hidden="true" />
                  )}
                  {t.hintButton}
                </Button>
              ) : (
                <p className="text-xs text-muted-foreground">{t.hintLocked(remainingForHint)}</p>
              )}
            </div>
          )}
        </div>
      ) : null}

      {/* Otkrivanje reči po završetku igre */}
      {status !== "playing" && reveal ? (
        <div className="w-full max-w-xl">
          <OrdleRevealCard
            reveal={reveal}
            won={status === "won"}
            attempts={guesses.length}
            countdown={countdown}
            onShare={() => void handleShare()}
            onOpenStats={() => setStatsOpen(true)}
          />
        </div>
      ) : null}

      {/* Norveška tastatura na ekranu (sa Æ, Ø, Å) */}
      {status === "playing" ? (
        <div role="group" aria-label={t.keyboardLabel} className="mt-1 flex w-full max-w-xl flex-col gap-1.5 sm:gap-2">
          {NORWEGIAN_KEYBOARD_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="flex justify-center gap-1 sm:gap-1.5">
              {row.map((key) => {
                const isEnter = key === "ENTER";
                const isBackspace = key === "BACKSPACE";
                const isSpecial = key === "æ" || key === "ø" || key === "å";
                const state = isEnter || isBackspace ? undefined : keyboardStates[key];

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={submitting}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleKey(key)}
                    aria-label={isEnter ? t.enter : isBackspace ? t.backspace : key.toUpperCase()}
                    className={cn(
                      "inline-flex min-h-12 touch-manipulation items-center justify-center rounded-xl border font-semibold transition-[transform,background-color,color] duration-150 select-none active:scale-95 disabled:opacity-60",
                      isEnter || isBackspace
                        ? "flex-[1.5] px-2 text-xs sm:px-3 sm:text-sm"
                        : "min-w-0 flex-1 text-sm uppercase sm:text-base",
                      isEnter
                        ? "border-fjord bg-fjord text-snow hover:bg-fjord-soft dark:text-snow"
                        : keyStateClass(state),
                      isSpecial && !state && "border-aurora-teal/55 text-fjord",
                    )}
                  >
                    {isEnter ? (
                      submitting ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <CornerDownLeft className="size-4 sm:hidden" aria-hidden="true" />
                          <span className="hidden sm:inline">{t.enter}</span>
                        </span>
                      )
                    ) : isBackspace ? (
                      <Delete className="size-5" aria-hidden="true" />
                    ) : (
                      key
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      ) : null}

      <OrdleHelpDialog open={helpOpen} onOpenChange={setHelpOpen} />
      <OrdleStatsDialog
        open={statsOpen}
        onOpenChange={setStatsOpen}
        stats={stats}
        todayAttempts={status === "won" ? guesses.length : null}
        canShare={status !== "playing"}
        onShare={() => void handleShare()}
        countdown={countdown}
      />
    </div>
  );
}
