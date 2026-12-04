import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";

/**
 * Pomoćne funkcije za podatke o zahtevu. ZAJEDNIČKI FAJL (Faza 1).
 * IP adresa se nikad ne čuva u čistom obliku: samo SHA-256(ip + IP_HASH_SALT).
 */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return h.get("x-real-ip")?.trim() || "unknown";
}

export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT ?? "";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

export async function getIpHash(): Promise<string> {
  return hashIp(await getClientIp());
}

export async function getUserAgent(): Promise<string> {
  return (await headers()).get("user-agent") ?? "";
}

const BOT_RE =
  /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link|whatsapp|telegram|discord|preview|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|curl|wget|python-requests|httpclient|axios|node-fetch|go-http|java\/|okhttp/i;

/** Gruba detekcija botova po User-Agent-u (prazan UA se tretira kao bot). */
export function isBotUserAgent(ua: string | null | undefined): boolean {
  if (!ua) return true;
  return BOT_RE.test(ua);
}
