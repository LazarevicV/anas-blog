import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { publicText } from "@/lib/i18n/sr/public";
import { cn } from "@/lib/utils";

export const PAGE_PARAM = "strana";

type Query = Record<string, string | undefined>;

/** URL za datu stranicu; prva stranica nema `?strana=` (jedan kanonski URL). */
export function pageHref(basePath: string, query: Query, page: number): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v) sp.set(k, v);
  if (page > 1) sp.set(PAGE_PARAM, String(page));
  else sp.delete(PAGE_PARAM);
  const qs = sp.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/** Brojevi stranica sa „…": 1 … 4 5 6 … 12 */
export function pageWindow(page: number, total: number): (number | "gap")[] {
  const pages = new Set([1, total, page - 1, page, page + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  for (const p of sorted) {
    const prev = out.at(-1);
    if (typeof prev === "number" && p - prev > 1) {
      if (p - prev === 2) out.push(prev + 1);
      else out.push("gap");
    }
    out.push(p);
  }
  return out;
}

/** Parsira `?strana=` u ceo broj ≥ 1. */
export function parsePage(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const n = Number.parseInt(raw ?? "1", 10);
  return Number.isFinite(n) && n >= 1 ? Math.min(n, 10_000) : 1;
}

const itemBase =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg px-3 text-sm font-medium transition-colors duration-200";

/** Navigacija kroz stranice: rel="prev/next", aria-current na trenutnoj. */
export function PaginationNav({
  page,
  totalPages,
  basePath,
  query = {},
  className,
}: {
  page: number;
  totalPages: number;
  basePath: string;
  query?: Query;
  className?: string;
}) {
  if (totalPages <= 1) return null;
  const t = publicText.pagination;
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav aria-label={t.label} className={cn("mt-12 flex justify-center", className)}>
      <ul className="flex flex-wrap items-center justify-center gap-1">
        <li>
          {hasPrev ? (
            <Link
              href={pageHref(basePath, query, page - 1)}
              rel="prev"
              aria-label={t.previousAria}
              className={cn(itemBase, "text-foreground hover:bg-muted")}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t.previous}</span>
            </Link>
          ) : (
            <span className={cn(itemBase, "text-muted-foreground/60")} aria-hidden="true">
              <ChevronLeft className="size-4" />
              <span className="hidden sm:inline">{t.previous}</span>
            </span>
          )}
        </li>
        {pageWindow(Math.min(page, totalPages), totalPages).map((p, i) =>
          p === "gap" ? (
            <li key={`gap-${i}`} aria-hidden="true" className="px-1 text-muted-foreground">
              …
            </li>
          ) : (
            <li key={p}>
              <Link
                href={pageHref(basePath, query, p)}
                aria-label={t.page(p)}
                aria-current={p === page ? "page" : undefined}
                className={cn(
                  itemBase,
                  p === page
                    ? "border border-border bg-card text-fjord shadow-soft"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {p}
              </Link>
            </li>
          ),
        )}
        <li>
          {hasNext ? (
            <Link
              href={pageHref(basePath, query, page + 1)}
              rel="next"
              aria-label={t.nextAria}
              className={cn(itemBase, "text-foreground hover:bg-muted")}
            >
              <span className="hidden sm:inline">{t.next}</span>
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          ) : (
            <span className={cn(itemBase, "text-muted-foreground/60")} aria-hidden="true">
              <span className="hidden sm:inline">{t.next}</span>
              <ChevronRight className="size-4" />
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
