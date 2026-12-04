export { cn } from "cn";

/**
 * Pretvara tekst u URL slug. Ispravno transliteriše norveška (æ ø å) i srpska (č ć š ž đ) slova.
 * "Ærlig talt: på norsk" → "aerlig-talt-pa-norsk", "Đurđevdan" → "djurdjevdan"
 */
const TRANSLIT: Record<string, string> = {
  æ: "ae",
  ø: "o",
  å: "a",
  Æ: "ae",
  Ø: "o",
  Å: "a",
  đ: "dj",
  Đ: "dj",
  č: "c",
  ć: "c",
  š: "s",
  ž: "z",
  Č: "c",
  Ć: "c",
  Š: "s",
  Ž: "z",
  ß: "ss",
  ä: "a",
  ö: "o",
  ü: "u",
  é: "e",
  è: "e",
  ê: "e",
  ó: "o",
  ò: "o",
  ô: "o",
};

export function slugify(input: string, maxLength = 80): string {
  return input
    .replace(/[^\u0000-~]/g, (ch) => TRANSLIT[ch] ?? ch)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
}

/** Skraćuje tekst na granici reči i dodaje „…". */
export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > max * 0.6 ? lastSpace : max).trimEnd()}…`;
}

/** Apsolutni URL sajta (za OG, RSS, sitemap, kanonske linkove). */
export function absoluteUrl(path = "/"): string {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
