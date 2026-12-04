import { describe, expect, it } from "vitest";
import {
  buildShareText,
  deriveKeyboardStates,
  EMPTY_ORDLE_STATS,
  evaluateGuess,
  isNorwegianLetter,
  isValidNorwegianWord,
  normalizeNorwegianWord,
  ordleEditionNumber,
  updateOrdleStats,
} from "../game";

describe("Ordle normalization and validation", () => {
  it("normalizes Norwegian uppercase letters æ, ø, å", () => {
    expect(normalizeNorwegianWord("  ÆØÅ  ")).toBe("æøå");
    expect(normalizeNorwegianWord("LÆRER")).toBe("lærer");
    expect(normalizeNorwegianWord("PÅSKE")).toBe("påske");
  });

  it("validates allowed characters and length", () => {
    expect(isValidNorwegianWord("fjord")).toBe(true);
    expect(isValidNorwegianWord("drøm")).toBe(true);
    expect(isValidNorwegianWord("koselig")).toBe(true);
    expect(isValidNorwegianWord("snø")).toBe(false); // too short (<4)
    expect(isValidNorwegianWord("friluftsliv")).toBe(false); // too long (>8)
    expect(isValidNorwegianWord("ćevap")).toBe(false); // Serbian diacritics not in Norwegian alphabet
    expect(isValidNorwegianWord("fjor1")).toBe(false);
    expect(isValidNorwegianWord("fj rd")).toBe(false);
  });

  it("checks single Norwegian letters", () => {
    expect(isNorwegianLetter("ø")).toBe(true);
    expect(isNorwegianLetter("Å")).toBe(true);
    expect(isNorwegianLetter("ž")).toBe(false);
    expect(isNorwegianLetter("ab")).toBe(false);
  });
});

describe("evaluateGuess", () => {
  it("marks exact match as all correct including æ ø å", () => {
    expect(evaluateGuess("BØKER", "bøker")).toEqual(["correct", "correct", "correct", "correct", "correct"]);
  });

  it("handles duplicate letters accurately (canonical two-pass Wordle)", () => {
    // Target "fjell" has two 'l' at indices 3,4; guess "lille" has three 'l' at 0,2,3
    // Index 3 is exact match ('l'), leaving 1 'l' for index 0 -> present, index 2 -> absent.
    // Index 4 'e' -> present (target has 'e' at index 2).
    expect(evaluateGuess("lille", "fjell")).toEqual(["present", "absent", "absent", "correct", "present"]);

    // Target "kaffe" has two 'f' at 2,3; guess "fffff" marks 2,3 correct and 0,1,4 absent
    expect(evaluateGuess("fffff", "kaffe")).toEqual(["absent", "absent", "correct", "correct", "absent"]);

    // Target "drøm" (4 letters), guess "rømm" -> r present, ø present, m absent (wait: m at 3 is exact!)
    expect(evaluateGuess("rømm", "drøm")).toEqual(["present", "present", "absent", "correct"]);
  });

  it("throws when guess length differs from target", () => {
    expect(() => evaluateGuess("drøm", "fjord")).toThrow();
  });
});

describe("deriveKeyboardStates", () => {
  it("keeps highest priority state per letter", () => {
    const states = deriveKeyboardStates([
      { guess: "kaffe", tiles: ["absent", "absent", "present", "absent", "present"] },
      { guess: "fjell", tiles: ["correct", "absent", "correct", "absent", "absent"] },
    ]);
    expect(states.f).toBe("correct");
    expect(states.e).toBe("correct");
    expect(states.k).toBe("absent");
    expect(states.j).toBe("absent");
  });
});

describe("updateOrdleStats and edition numbers", () => {
  it("computes consecutive streaks and prevents double counting the same day", () => {
    let stats = updateOrdleStats(EMPTY_ORDLE_STATS, { dateKey: "2026-12-05", won: true, attempts: 3 });
    expect(stats.played).toBe(1);
    expect(stats.won).toBe(1);
    expect(stats.currentStreak).toBe(1);
    expect(stats.maxStreak).toBe(1);
    expect(stats.distribution).toEqual([0, 0, 1, 0, 0, 0]);

    // Same day again -> no-op
    stats = updateOrdleStats(stats, { dateKey: "2026-12-05", won: true, attempts: 2 });
    expect(stats.played).toBe(1);

    // Next day win -> streak 2
    stats = updateOrdleStats(stats, { dateKey: "2026-12-06", won: true, attempts: 4 });
    expect(stats.currentStreak).toBe(2);
    expect(stats.maxStreak).toBe(2);

    // Skipped a day (Dec 8) -> streak resets to 1, maxStreak stays 2
    stats = updateOrdleStats(stats, { dateKey: "2026-12-08", won: true, attempts: 1 });
    expect(stats.currentStreak).toBe(1);
    expect(stats.maxStreak).toBe(2);

    // Loss next day -> currentStreak 0, maxStreak still 2
    stats = updateOrdleStats(stats, { dateKey: "2026-12-09", won: false, attempts: 6 });
    expect(stats.played).toBe(4);
    expect(stats.won).toBe(3);
    expect(stats.currentStreak).toBe(0);
    expect(stats.maxStreak).toBe(2);
  });

  it("produces increasing positive edition numbers", () => {
    expect(ordleEditionNumber("2026-12-01")).toBe(1);
    expect(ordleEditionNumber("2026-12-05")).toBe(5);
  });
});

describe("buildShareText", () => {
  it("formats shareable emoji grid with edition, score and URL", () => {
    const text = buildShareText({
      editionNumber: 5,
      won: true,
      guesses: [
        { guess: "kaffe", tiles: ["absent", "absent", "present", "absent", "absent"] },
        { guess: "fjord", tiles: ["correct", "correct", "correct", "correct", "correct"] },
      ],
      usedHint: true,
      url: "https://example.com/ordle",
    });
    expect(text).toBe("Norveški Ordle #5 · 2/6 💡 🇳🇴\n\n⬜⬜🟨⬜⬜\n🟩🟩🟩🟩🟩\n\nhttps://example.com/ordle");
  });
});
