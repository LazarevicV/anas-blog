/**
 * YouTube URL → youtube-nocookie embed. Prihvata youtube.com/watch, youtu.be, shorts, embed i live.
 * Izlaz je isključivo `https://www.youtube-nocookie.com/embed/<id>` (opciono `?start=<s>`).
 */
const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

export const YOUTUBE_EMBED_RE = /^https:\/\/www\.youtube-nocookie\.com\/embed\/[A-Za-z0-9_-]{11}(?:\?start=\d{1,6})?$/;

export interface ParsedYoutube {
  id: string;
  start: number;
}

/** "90", "90s", "1m30s", "1h2m3s" → sekunde. */
function parseStart(raw: string | null): number {
  if (!raw) return 0;
  if (/^\d+$/.test(raw)) return Number(raw);
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(raw);
  if (!m || !m[0]) return 0;
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
}

export function parseYoutubeUrl(input: string | null | undefined): ParsedYoutube | null {
  if (!input) return null;
  let raw = input.trim();
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase();
  const parts = url.pathname.split("/").filter(Boolean);
  let id: string | undefined;

  if (host === "youtu.be" || host === "www.youtu.be") {
    id = parts[0];
  } else if (YOUTUBE_HOSTS.has(host)) {
    if (parts[0] === "watch") id = url.searchParams.get("v") ?? undefined;
    else if (["shorts", "embed", "live", "v"].includes(parts[0] ?? "")) id = parts[1];
  }

  if (!id || !VIDEO_ID_RE.test(id)) return null;
  const start = Math.min(parseStart(url.searchParams.get("t") ?? url.searchParams.get("start")), 999_999);
  return { id, start };
}

export function toYoutubeEmbedUrl(id: string, start = 0): string {
  const base = `https://www.youtube-nocookie.com/embed/${id}`;
  return start > 0 ? `${base}?start=${Math.floor(start)}` : base;
}

/** Normalizuje bilo koji podržan YouTube URL u embed URL, ili null. */
export function normalizeYoutubeSrc(src: string | null | undefined, start?: number | null): string | null {
  const parsed = parseYoutubeUrl(src);
  if (!parsed) return null;
  const s = typeof start === "number" && Number.isFinite(start) && start > 0 ? start : parsed.start;
  return toYoutubeEmbedUrl(parsed.id, Math.min(Math.floor(s), 999_999));
}
