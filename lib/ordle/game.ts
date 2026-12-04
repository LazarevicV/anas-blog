/**
 * Čista logika igre Norveški Ordle (bez server-only / browser zavisnosti).
 * Podržava norveški alfabet (a–z + æ, ø, å) i fleksibilnu dužinu reči (4–8 slova).
 */
import { dayIndex } from "@/lib/time";

export const ORDLE_MIN_LENGTH = 4;
export const ORDLE_MAX_LENGTH = 8;
export const ORDLE_MAX_ATTEMPTS = 6;
/** Broj završenih pokušaja posle kog se otključava dugme „Pomoć“. */
export const ORDLE_HINT_UNLOCK_ATTEMPTS = 2;
/** Broj završenih pokušaja posle kog se (uz prilagođen nagoveštaj) otključava i prevod. */
export const ORDLE_TRANSLATION_UNLOCK_ATTEMPTS = 4;
/** Početni datum za numeraciju dnevnih izdanja (#1, #2, …). */
export const ORDLE_EPOCH_DATE_KEY = "2026-12-01";

export type TileState = "correct" | "present" | "absent";

export interface EvaluatedGuess {
  guess: string;
  tiles: TileState[];
}

export interface OrdleStats {
  played: number;
  won: number;
  currentStreak: number;
  maxStreak: number;
  /** Broj pobeda iz 1, 2, 3, 4, 5 ili 6 pokušaja. */
  distribution: [number, number, number, number, number, number];
  /** Beogradski dan poslednje završene igre ("YYYY-MM-DD") radi sprečavanja duplog brojanja i računanja niza. */
  lastCompletedDateKey: string | null;
}

export const EMPTY_ORDLE_STATS: OrdleStats = {
  played: 0,
  won: 0,
  currentStreak: 0,
  maxStreak: 0,
  distribution: [0, 0, 0, 0, 0, 0],
  lastCompletedDateKey: null,
};

/** Norveški QWERTY raspored tastature sa Æ, Ø i Å. */
export const NORWEGIAN_KEYBOARD_ROWS: readonly (readonly string[])[] = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "å"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ø", "æ"],
  ["ENTER", "z", "x", "c", "v", "b", "n", "m", "BACKSPACE"],
] as const;

export const NORWEGIAN_SPECIAL_LETTERS = ["æ", "ø", "å"] as const;

const NORWEGIAN_WORD_RE = /^[a-zæøå]+$/;
const NORWEGIAN_LETTER_RE = /^[a-zæøå]$/;

/** Normalizuje unos u mala norveška slova nezavisno od sistemskog lokala. */
export function normalizeNorwegianWord(input: string): string {
  return input
    .trim()
    .replace(/Æ/g, "æ")
    .replace(/Ø/g, "ø")
    .replace(/Å/g, "å")
    .toLowerCase();
}

/** Da li je pojedinačan znak validno slovo norveškog alfabeta. */
export function isNorwegianLetter(ch: string): boolean {
  if (ch.length !== 1) return false;
  return NORWEGIAN_LETTER_RE.test(normalizeNorwegianWord(ch));
}

/** Proverava da li reč sadrži isključivo norveška slova (a–z, æ, ø, å) i zadovoljava opseg dužine. */
export function isValidNorwegianWord(
  word: string,
  minLen = ORDLE_MIN_LENGTH,
  maxLen = ORDLE_MAX_LENGTH,
): boolean {
  const normalized = normalizeNorwegianWord(word);
  if (normalized.length < minLen || normalized.length > maxLen) return false;
  return NORWEGIAN_WORD_RE.test(normalized);
}

/**
 * Kanonski dvoprolazni Wordle algoritam:
 * 1) Tačna poklapanja na poziciji dobijaju "correct" i troše slovo iz ciljnog skupa.
 * 2) Preostala slova dobijaju "present" samo onoliko puta koliko ih je ostalo u ciljnoj reči; inače "absent".
 */
export function evaluateGuess(rawGuess: string, rawTarget: string): TileState[] {
  const guess = [...normalizeNorwegianWord(rawGuess)];
  const target = [...normalizeNorwegianWord(rawTarget)];
  if (guess.length !== target.length) {
    throw new Error(`Dužina pokušaja (${guess.length}) ne odgovara dužini reči (${target.length}).`);
  }

  const result: TileState[] = new Array<TileState>(target.length).fill("absent");
  const remaining = new Map<string, number>();

  for (let i = 0; i < target.length; i++) {
    const t = target[i]!;
    if (guess[i] === t) {
      result[i] = "correct";
    } else {
      remaining.set(t, (remaining.get(t) ?? 0) + 1);
    }
  }

  for (let i = 0; i < guess.length; i++) {
    if (result[i] === "correct") continue;
    const g = guess[i]!;
    const count = remaining.get(g) ?? 0;
    if (count > 0) {
      result[i] = "present";
      remaining.set(g, count - 1);
    }
  }

  return result;
}

const TILE_PRIORITY: Record<TileState, number> = {
  absent: 1,
  present: 2,
  correct: 3,
};

/** Izvodi najjače poznato stanje za svaki taster na tastaturi (correct > present > absent). */
export function deriveKeyboardStates(guesses: readonly EvaluatedGuess[]): Record<string, TileState> {
  const states: Record<string, TileState> = {};
  for (const row of guesses) {
    const letters = [...normalizeNorwegianWord(row.guess)];
    for (let i = 0; i < letters.length; i++) {
      const ch = letters[i]!;
      const next = row.tiles[i];
      if (!next) continue;
      const prev = states[ch];
      if (!prev || TILE_PRIORITY[next] > TILE_PRIORITY[prev]) {
        states[ch] = next;
      }
    }
  }
  return states;
}

/** Deterministički redni broj današnjeg izdanja (za naslov i deljenje rezultata). */
export function ordleEditionNumber(dateKey: string): number {
  return Math.max(1, dayIndex(dateKey) - dayIndex(ORDLE_EPOCH_DATE_KEY) + 1);
}

/** Ažurira lokalnu statistiku posle završene igre (idempotentno za isti dateKey). */
export function updateOrdleStats(
  prev: OrdleStats,
  result: { dateKey: string; won: boolean; attempts: number },
): OrdleStats {
  if (prev.lastCompletedDateKey === result.dateKey) return prev;

  const distribution: OrdleStats["distribution"] = [...prev.distribution];
  let currentStreak = 0;

  if (result.won) {
    const idx = Math.min(Math.max(1, result.attempts), ORDLE_MAX_ATTEMPTS) - 1;
    distribution[idx] = (distribution[idx] ?? 0) + 1;

    const isConsecutive =
      prev.lastCompletedDateKey !== null && dayIndex(result.dateKey) === dayIndex(prev.lastCompletedDateKey) + 1;
    currentStreak = isConsecutive ? prev.currentStreak + 1 : 1;
  }

  return {
    played: prev.played + 1,
    won: prev.won + (result.won ? 1 : 0),
    currentStreak,
    maxStreak: Math.max(prev.maxStreak, currentStreak),
    distribution,
    lastCompletedDateKey: result.dateKey,
  };
}

const SHARE_EMOJI: Record<TileState, string> = {
  correct: "🟩",
  present: "🟨",
  absent: "⬜",
};

/** Pravi tekst sa emoji mrežom spreman za deljenje na mrežama ili u poruci. */
export function buildShareText(params: {
  editionNumber: number;
  won: boolean;
  guesses: readonly EvaluatedGuess[];
  maxAttempts?: number;
  usedHint?: boolean;
  url?: string;
}): string {
  const max = params.maxAttempts ?? ORDLE_MAX_ATTEMPTS;
  const score = params.won ? `${params.guesses.length}/${max}` : `X/${max}`;
  const hintSuffix = params.usedHint ? " 💡" : "";
  const header = `Norveški Ordle #${params.editionNumber} · ${score}${hintSuffix} 🇳🇴`;
  const grid = params.guesses.map((g) => g.tiles.map((s) => SHARE_EMOJI[s]).join("")).join("\n");
  return params.url ? `${header}\n\n${grid}\n\n${params.url}` : `${header}\n\n${grid}`;
}
