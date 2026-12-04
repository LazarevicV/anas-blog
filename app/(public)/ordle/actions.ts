"use server";

import { z } from "zod";
import { getPlayableOrdleById, toOrdleReveal } from "@/lib/data";
import { publicText } from "@/lib/i18n/sr/public";
import {
  evaluateGuess,
  isValidNorwegianWord,
  normalizeNorwegianWord,
  ORDLE_MAX_ATTEMPTS,
  type TileState,
} from "@/lib/ordle/game";
import { rateLimit } from "@/lib/rate-limit";
import { getIpHash } from "@/lib/request";
import type { ActionResult, OrdleHintPayload, OrdleReveal } from "@/lib/types";
import { idSchema } from "@/lib/validation/common";

const guessSchema = z.object({
  puzzleId: idSchema,
  guess: z.string().trim().min(1).max(32),
  attempt: z.number().int().min(1).max(ORDLE_MAX_ATTEMPTS),
});

const hintSchema = z.object({
  puzzleId: idSchema,
  level: z.union([z.literal(1), z.literal(2)]).default(1),
});

export interface GuessEvaluationResult {
  guess: string;
  tiles: TileState[];
  solved: boolean;
  reveal?: OrdleReveal;
}

/**
 * Provera jednog pokušaja u Norveškom Ordle-u na serveru.
 * Tajna reč se nikada ne šalje klijentu dok igrač ne pobedi ili ne potroši svih 6 pokušaja.
 */
export async function submitOrdleGuessAction(input: unknown): Promise<ActionResult<GuessEvaluationResult>> {
  const parsed = guessSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: publicText.ordle.genericError };

  const ipHash = await getIpHash();
  const rl = await rateLimit({ scope: "ordle-guess", identifier: ipHash, limit: 60, windowSec: 600 });
  if (!rl.ok) return { ok: false, error: publicText.ordle.rateLimited };

  const { puzzleId, attempt } = parsed.data;
  const puzzle = await getPlayableOrdleById(puzzleId);
  if (!puzzle) return { ok: false, error: publicText.ordle.none };

  const targetLen = [...puzzle.word].length;
  const guess = normalizeNorwegianWord(parsed.data.guess);
  const guessLen = [...guess].length;

  if (guessLen !== targetLen) {
    return { ok: false, error: publicText.ordle.tooShort(targetLen) };
  }
  if (!isValidNorwegianWord(guess, targetLen, targetLen)) {
    return { ok: false, error: publicText.ordle.invalidChars };
  }

  const tiles = evaluateGuess(guess, puzzle.word);
  const solved = tiles.every((t) => t === "correct");
  const finished = solved || attempt >= ORDLE_MAX_ATTEMPTS;

  return {
    ok: true,
    data: {
      guess,
      tiles,
      solved,
      reveal: finished ? toOrdleReveal(puzzle) : undefined,
    },
  };
}

/**
 * Vraća pomoć tokom igre bez otkrivanja same norveške reči ili primera rečenice.
 * Nivo 1: nagoveštaj (ako postoji) + vrsta reči/rod; ako nema nagoveštaja, odmah i prevod na srpski.
 * Nivo 2: otkriva i prevod na srpski.
 */
export async function getOrdleHintAction(input: unknown): Promise<ActionResult<OrdleHintPayload>> {
  const parsed = hintSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: publicText.ordle.genericError };

  const ipHash = await getIpHash();
  const rl = await rateLimit({ scope: "ordle-hint", identifier: ipHash, limit: 30, windowSec: 600 });
  if (!rl.ok) return { ok: false, error: publicText.ordle.rateLimited };

  const puzzle = await getPlayableOrdleById(parsed.data.puzzleId);
  if (!puzzle) return { ok: false, error: publicText.ordle.none };

  const hasCustomHint = Boolean(puzzle.hint?.trim());
  const includeTranslation = parsed.data.level === 2 || !hasCustomHint;

  return {
    ok: true,
    data: {
      hint: puzzle.hint,
      partOfSpeech: puzzle.partOfSpeech,
      gender: puzzle.gender,
      translation: includeTranslation ? puzzle.translation : null,
    },
  };
}
