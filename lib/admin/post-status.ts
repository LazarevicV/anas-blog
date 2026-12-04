/**
 * Pravila statusa i datuma objave (čista logika, testirana u post-status.test.ts).
 * Zakazivanje: datum iz <input type="datetime-local"> se tumači kao Europe/Belgrade.
 */
import { fromBelgradeLocalInput } from "@/lib/time";
import type { PostStatus } from "@/lib/types";

export type PublishResolution =
  | { ok: true; status: PostStatus; publishedAt: Date | null }
  | { ok: false; field: "scheduledAt"; error: string };

/**
 * Izračunava status i `publishedAt` pri čuvanju:
 *  - PUBLISHED: zadržava raniji datum objave ako je u prošlosti, inače `now`
 *    (zakazan pa vraćen u nacrt tekst ne sme ostati „objavljen u budućnosti").
 *  - SCHEDULED: datum je obavezan i mora biti u budućnosti.
 *  - DRAFT / ARCHIVED: `publishedAt` ostaje kakav je (nije javno; čuva se istorija objave).
 */
export function resolvePublishState(input: {
  status: PostStatus;
  scheduledAt?: string | null;
  currentPublishedAt: Date | null;
  now?: Date;
}): PublishResolution {
  const now = input.now ?? new Date();
  switch (input.status) {
    case "PUBLISHED": {
      const keep = input.currentPublishedAt && input.currentPublishedAt.getTime() <= now.getTime();
      return { ok: true, status: "PUBLISHED", publishedAt: keep ? input.currentPublishedAt : now };
    }
    case "SCHEDULED": {
      if (!input.scheduledAt) return { ok: false, field: "scheduledAt", error: "Izaberite datum i vreme objave." };
      let at: Date;
      try {
        at = fromBelgradeLocalInput(input.scheduledAt);
      } catch {
        return { ok: false, field: "scheduledAt", error: "Neispravan datum i vreme." };
      }
      if (Number.isNaN(at.getTime())) return { ok: false, field: "scheduledAt", error: "Neispravan datum i vreme." };
      if (at.getTime() <= now.getTime())
        return { ok: false, field: "scheduledAt", error: "Datum objave mora biti u budućnosti." };
      return { ok: true, status: "SCHEDULED", publishedAt: at };
    }
    case "DRAFT":
    case "ARCHIVED":
      return { ok: true, status: input.status, publishedAt: input.currentPublishedAt };
  }
}

/** Autosave piše reviziju (a ne Post) dok je tekst javan ili zakazan. */
export function autosaveTargetsRevision(status: PostStatus): boolean {
  return status === "PUBLISHED" || status === "SCHEDULED";
}

/** Slug sme automatski da prati naslov samo dok tekst nikad nije bio objavljen. */
export function canAutoSlug(post: { status: PostStatus; publishedAt: Date | null } | null): boolean {
  return !post || (post.status === "DRAFT" && post.publishedAt === null);
}

/** Jedinstven slug: "osnova", "osnova-2", "osnova-3", … (prvi koji nije zauzet). */
export function nextFreeSlug(base: string, taken: ReadonlySet<string>, maxLength = 100): string {
  const root = (base || "tekst").slice(0, maxLength).replace(/-+$/g, "") || "tekst";
  if (!taken.has(root)) return root;
  for (let i = 2; i < 10_000; i++) {
    const suffix = `-${i}`;
    const candidate = `${root.slice(0, maxLength - suffix.length).replace(/-+$/g, "")}${suffix}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${root.slice(0, maxLength - 9)}-${Date.now().toString(36)}`;
}

export type StatusBadge = { label: string; tone: "draft" | "published" | "scheduled" | "archived" };

/** Labela statusa za listu; zakazan tekst čiji je datum prošao je već javan. */
export function statusBadge(
  post: { status: PostStatus; publishedAt: Date | null },
  formatScheduled: (d: Date) => string,
  now: Date = new Date(),
): StatusBadge {
  switch (post.status) {
    case "DRAFT":
      return { label: "Nacrt", tone: "draft" };
    case "ARCHIVED":
      return { label: "Arhiva", tone: "archived" };
    case "PUBLISHED":
      return { label: "Objavljeno", tone: "published" };
    case "SCHEDULED":
      if (post.publishedAt && post.publishedAt.getTime() > now.getTime())
        return { label: `Zakazano za ${formatScheduled(post.publishedAt)}`, tone: "scheduled" };
      return { label: "Objavljeno", tone: "published" };
  }
}
