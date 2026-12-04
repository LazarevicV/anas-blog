import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Učitava TTF fontove sa diska (satori ne podržava woff2). Fontovi imaju latin + latin-ext,
 * pa su æ ø å č ć š ž đ ispravno prikazani. Putanje su literalne radi praćenja fajlova pri deploy-u.
 */
type OgFont = { name: string; data: Buffer; weight: 400 | 600; style: "normal" };

let cached: Promise<OgFont[]> | null = null;

export function loadOgFonts(): Promise<OgFont[]> {
  cached ??= Promise.all([
    readFile(join(process.cwd(), "lib/og/fonts/Fraunces-SemiBold.ttf")),
    readFile(join(process.cwd(), "lib/og/fonts/Inter-Regular.ttf")),
    readFile(join(process.cwd(), "lib/og/fonts/Inter-SemiBold.ttf")),
  ]).then(([fraunces, interRegular, interSemi]) => [
    { name: "Fraunces", data: fraunces, weight: 600 as const, style: "normal" as const },
    { name: "Inter", data: interRegular, weight: 400 as const, style: "normal" as const },
    { name: "Inter", data: interSemi, weight: 600 as const, style: "normal" as const },
  ]);
  cached.catch(() => {
    cached = null;
  });
  return cached;
}
