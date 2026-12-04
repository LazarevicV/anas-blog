import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Paginacija preko linkova (?page=N), čuva ostale parametre pretrage. */
export function AdminPagination({
  page,
  totalPages,
  basePath,
  params,
}: {
  page: number;
  totalPages: number;
  basePath: string;
  params: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  const cls =
    "inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm transition-colors hover:bg-muted aria-disabled:pointer-events-none aria-disabled:opacity-40";
  return (
    <nav aria-label="Stranice" className="mt-6 flex items-center justify-between gap-2">
      <Link href={href(page - 1)} className={cls} aria-disabled={page <= 1} tabIndex={page <= 1 ? -1 : undefined}>
        <ChevronLeft className="size-4" /> Prethodna
      </Link>
      <p className="text-sm text-muted-foreground tabular-nums">
        Strana {page} od {totalPages}
      </p>
      <Link
        href={href(page + 1)}
        className={cn(cls)}
        aria-disabled={page >= totalPages}
        tabIndex={page >= totalPages ? -1 : undefined}
      >
        Sledeća <ChevronRight className="size-4" />
      </Link>
    </nav>
  );
}
