/**
 * i18n: tekstovi interfejsa po oblastima. Svaki podagent ima SVOJ fajl u lib/i18n/sr/
 * (public.ts → A1, editor.ts → A2, admin.ts → A3, community.ts → A4) i sme da menja samo njega.
 * Kad se doda engleski: lib/i18n/en/* sa istim oblikom (satisfies), i getDictionary("en").
 * Ovaj fajl (index.ts) i common.ts su ZAJEDNIČKI (Faza 1).
 */
import { common } from "./sr/common";

export const locales = ["sr"] as const; // kasnije: ["sr", "en"]
export type UiLocale = (typeof locales)[number];
export const defaultLocale: UiLocale = "sr";

const sr = { common };
export type Dictionary = typeof sr;

const dictionaries: Record<UiLocale, Dictionary> = { sr };

/** Radi i u server i u klijent komponentama (običan objekat, bez I/O). */
export function getDictionary(locale: UiLocale = defaultLocale): Dictionary {
  return dictionaries[locale];
}

export const t = getDictionary();
