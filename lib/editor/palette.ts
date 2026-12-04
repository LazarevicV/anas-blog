/**
 * Kurirana paleta boja za tekst i isticanje. Vrednost koja se čuva u dokumentu je CSS promenljiva
 * sa rezervnom (svetlom) bojom, npr. `var(--tc-red, #b42318)`. Promenljive su definisane u
 * components/editor/content.css posebno za svetlu i tamnu temu, pa je tekst čitljiv u obe;
 * rezervna boja važi tamo gde promenljive ne postoje (RSS čitači, email).
 */
export interface PaletteColor {
  /** Ključ u editorText.colors.names i deo imena CSS promenljive. */
  key: string;
  /** Vrednost koja se upisuje u dokument. */
  value: string;
}

/** Boje teksta: [ključ, svetla, tamna] (tamne vrednosti su u content.css). */
export const TEXT_COLORS = [
  ["fjord", "#1f4468"],
  ["teal", "#0e7480"],
  ["green", "#1f7a55"],
  ["violet", "#6a4ff0"],
  ["red", "#b42318"],
  ["amber", "#9a5b00"],
  ["slate", "#556273"],
] as const;

/** Boje isticanja (pozadina; tekst nasleđuje boju). */
export const HIGHLIGHT_COLORS = [
  ["yellow", "#fcefa1"],
  ["mint", "#c8f0dc"],
  ["sky", "#d2e7f8"],
  ["lilac", "#e4dcff"],
  ["rose", "#fad6dc"],
] as const;

export type TextColorKey = (typeof TEXT_COLORS)[number][0];
export type HighlightColorKey = (typeof HIGHLIGHT_COLORS)[number][0];

export const textColorValue = (key: string, fallback: string) => `var(--tc-${key}, ${fallback})`;
export const highlightColorValue = (key: string, fallback: string) => `var(--hl-${key}, ${fallback})`;

export const textPalette: PaletteColor[] = TEXT_COLORS.map(([key, hex]) => ({ key, value: textColorValue(key, hex) }));
export const highlightPalette: PaletteColor[] = HIGHLIGHT_COLORS.map(([key, hex]) => ({
  key,
  value: highlightColorValue(key, hex),
}));

/**
 * Dozvoljene vrednosti boje u sadržaju: paleta (var sa hex rezervom), hex i rgb()/rgba().
 * Bez `;`, `{`, `}`, `url(`, `expression(`… (regex ih ne propušta).
 */
export const CSS_COLOR_RE =
  /^(?:var\(--(?:tc|hl)-[a-z]{1,16}(?:,\s*#[0-9a-fA-F]{3,8})?\)|#[0-9a-fA-F]{3,8}|rgba?\(\s*\d{1,3}%?\s*,\s*\d{1,3}%?\s*,\s*\d{1,3}%?\s*(?:,\s*(?:0|1|0?\.\d+))?\s*\))$/;

export function isSafeCssColor(value: unknown): value is string {
  return typeof value === "string" && CSS_COLOR_RE.test(value.trim());
}
