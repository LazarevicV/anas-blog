import { EMPTY_ORDLE_STATS, ORDLE_MAX_ATTEMPTS, type EvaluatedGuess, type OrdleStats } from "@/lib/ordle/game";
import type { OrdleHintPayload, OrdleReveal } from "@/lib/types";

const STATE_KEY = "anas-blog:ordle:v1:state";
const STATS_KEY = "anas-blog:ordle:v1:stats";

export type GameStatus = "playing" | "won" | "lost";

export interface SavedOrdleState {
  puzzleId: string;
  dateKey: string;
  guesses: EvaluatedGuess[];
  status: GameStatus;
  hint: OrdleHintPayload | null;
  hintLevel: 0 | 1 | 2;
  reveal: OrdleReveal | null;
}

export const EMPTY_SAVED_STATE: SavedOrdleState = {
  puzzleId: "",
  dateKey: "",
  guesses: [],
  status: "playing",
  hint: null,
  hintLevel: 0,
  reveal: null,
};

const listeners = new Set<() => void>();

function notify() {
  for (const l of listeners) l();
}

export function subscribeOrdleStorage(callback: () => void): () => void {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STATE_KEY || e.key === STATS_KEY || e.key === null) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function isValidTile(v: unknown): v is "correct" | "present" | "absent" {
  return v === "correct" || v === "present" || v === "absent";
}

let cachedStateRaw: string | null | undefined = undefined;
let cachedStateKey = "";
let cachedStateValue: SavedOrdleState = EMPTY_SAVED_STATE;

/** Referencijalno stabilan snapshot za useSyncExternalStore (čita iz localStorage-a). */
export function getSavedOrdleStateSnapshot(puzzleId: string, dateKey: string, wordLength: number): SavedOrdleState {
  const cacheKey = `${puzzleId}|${dateKey}|${wordLength}`;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STATE_KEY);
  } catch {
    return EMPTY_SAVED_STATE;
  }

  if (raw === cachedStateRaw && cacheKey === cachedStateKey) {
    return cachedStateValue;
  }

  cachedStateRaw = raw;
  cachedStateKey = cacheKey;

  if (!raw) {
    cachedStateValue = EMPTY_SAVED_STATE;
    return cachedStateValue;
  }

  try {
    const data = JSON.parse(raw) as Partial<SavedOrdleState>;
    if (data.puzzleId !== puzzleId || data.dateKey !== dateKey) {
      cachedStateValue = EMPTY_SAVED_STATE;
      return cachedStateValue;
    }
    if (!Array.isArray(data.guesses) || data.guesses.length > ORDLE_MAX_ATTEMPTS) {
      cachedStateValue = EMPTY_SAVED_STATE;
      return cachedStateValue;
    }

    const guesses: EvaluatedGuess[] = [];
    for (const g of data.guesses) {
      if (
        !g ||
        typeof g.guess !== "string" ||
        !Array.isArray(g.tiles) ||
        g.tiles.length !== wordLength ||
        !g.tiles.every(isValidTile)
      ) {
        cachedStateValue = EMPTY_SAVED_STATE;
        return cachedStateValue;
      }
      guesses.push({ guess: g.guess, tiles: g.tiles });
    }

    const status: GameStatus = data.status === "won" || data.status === "lost" ? data.status : "playing";
    const hintLevel: 0 | 1 | 2 = data.hintLevel === 2 ? 2 : data.hintLevel === 1 ? 1 : 0;

    cachedStateValue = {
      puzzleId,
      dateKey,
      guesses,
      status,
      hint: data.hint ?? null,
      hintLevel,
      reveal: data.reveal ?? null,
    };
    return cachedStateValue;
  } catch {
    cachedStateValue = EMPTY_SAVED_STATE;
    return cachedStateValue;
  }
}

export function saveOrdleState(state: SavedOrdleState): void {
  const raw = JSON.stringify(state);
  try {
    window.localStorage.setItem(STATE_KEY, raw);
  } catch {
    // Privatni mod ili puno skladište — nastavljamo sa kešom u memoriji.
  }
  cachedStateRaw = raw;
  cachedStateValue = state;
  notify();
}

let cachedStatsRaw: string | null | undefined = undefined;
let cachedStatsValue: OrdleStats = EMPTY_ORDLE_STATS;

/** Referencijalno stabilan snapshot lokalne statistike za useSyncExternalStore. */
export function getOrdleStatsSnapshot(): OrdleStats {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STATS_KEY);
  } catch {
    return EMPTY_ORDLE_STATS;
  }

  if (raw === cachedStatsRaw) return cachedStatsValue;
  cachedStatsRaw = raw;

  if (!raw) {
    cachedStatsValue = EMPTY_ORDLE_STATS;
    return cachedStatsValue;
  }

  try {
    const data = JSON.parse(raw) as Partial<OrdleStats>;
    if (
      typeof data.played !== "number" ||
      typeof data.won !== "number" ||
      typeof data.currentStreak !== "number" ||
      typeof data.maxStreak !== "number" ||
      !Array.isArray(data.distribution) ||
      data.distribution.length !== 6 ||
      !data.distribution.every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0)
    ) {
      cachedStatsValue = EMPTY_ORDLE_STATS;
      return cachedStatsValue;
    }
    cachedStatsValue = {
      played: Math.max(0, Math.floor(data.played)),
      won: Math.max(0, Math.floor(data.won)),
      currentStreak: Math.max(0, Math.floor(data.currentStreak)),
      maxStreak: Math.max(0, Math.floor(data.maxStreak)),
      distribution: [
        Math.floor(data.distribution[0]!),
        Math.floor(data.distribution[1]!),
        Math.floor(data.distribution[2]!),
        Math.floor(data.distribution[3]!),
        Math.floor(data.distribution[4]!),
        Math.floor(data.distribution[5]!),
      ],
      lastCompletedDateKey: typeof data.lastCompletedDateKey === "string" ? data.lastCompletedDateKey : null,
    };
    return cachedStatsValue;
  } catch {
    cachedStatsValue = EMPTY_ORDLE_STATS;
    return cachedStatsValue;
  }
}

export function saveOrdleStats(stats: OrdleStats): void {
  const raw = JSON.stringify(stats);
  try {
    window.localStorage.setItem(STATS_KEY, raw);
  } catch {
    // Ignoriši grešku skladišta.
  }
  cachedStatsRaw = raw;
  cachedStatsValue = stats;
  notify();
}

/** Računa preostalo vreme do ponoći u Beogradu (HH:MM:SS) za odbrojavanje do sledeće reči. */
export function formatTimeUntilNextBelgradeDay(now: Date = new Date()): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Belgrade",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, Number(p.value)]),
  );
  const elapsed = (parts.hour ?? 0) * 3600 + (parts.minute ?? 0) * 60 + (parts.second ?? 0);
  const left = Math.max(0, 86400 - elapsed);
  const h = Math.floor(left / 3600);
  const m = Math.floor((left % 3600) / 60);
  const s = left % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
