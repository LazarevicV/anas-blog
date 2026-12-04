import { toBelgradeLocalInput } from "@/lib/time";

/**
 * CSV pomoćne funkcije (bez server-only, pa se testiraju).
 * - UTF-8 sa BOM-om, da Excel ispravno prikaže æ ø å č ć š ž đ.
 * - Zaštita od CSV injection-a: vrednosti koje počinju sa = + - @ (ili tab/CR) dobijaju vodeći apostrof.
 * - Razdvajač je `;` jer Excel sa srpskim regionalnim podešavanjima očekuje tačku-zarez.
 */
export const CSV_BOM = "﻿";
export const CSV_DELIMITER = ";";

const DANGEROUS_START = /^[=+\-@\t\r]/;

export function csvCell(value: string | number | null | undefined, delimiter = CSV_DELIMITER): string {
  let s = value == null ? "" : String(value);
  if (DANGEROUS_START.test(s)) s = `'${s}`;
  if (s.includes('"') || s.includes("\n") || s.includes("\r") || s.includes(delimiter) || s.includes(",")) {
    s = `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function toCsv(rows: (string | number | null | undefined)[][], delimiter = CSV_DELIMITER): string {
  return CSV_BOM + rows.map((r) => r.map((c) => csvCell(c, delimiter)).join(delimiter)).join("\r\n") + "\r\n";
}

export interface SubscriberCsvRow {
  email: string;
  status: string;
  locale: string;
  source: string | null;
  createdAt: Date;
  confirmedAt: Date | null;
}

/** Beogradsko vreme kao "YYYY-MM-DD HH:mm". */
export function csvDate(date: Date | null): string {
  return date ? toBelgradeLocalInput(date).replace("T", " ") : "";
}

export function subscribersToCsv(subscribers: SubscriberCsvRow[]): string {
  return toCsv([
    ["email", "status", "locale", "izvor", "prijavljen", "potvrđen"],
    ...subscribers.map((s) => [s.email, s.status, s.locale, s.source, csvDate(s.createdAt), csvDate(s.confirmedAt)]),
  ]);
}
