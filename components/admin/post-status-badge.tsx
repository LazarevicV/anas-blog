import { statusBadge } from "@/lib/admin/post-status";
import { formatDate } from "@/lib/time";
import type { PostStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const tones = {
  draft: "bg-muted text-muted-foreground border-border",
  published: "bg-success/12 text-success border-success/25",
  scheduled: "bg-link/10 text-link border-link/25",
  archived: "bg-transparent text-muted-foreground border-border border-dashed",
} as const;

/** Značka statusa: Nacrt / Objavljeno / Zakazano za <datum u Beogradu> / Arhiva. */
export function PostStatusBadge({
  status,
  publishedAt,
  now,
  className,
}: {
  status: PostStatus;
  publishedAt: Date | null;
  now: Date;
  className?: string;
}) {
  const badge = statusBadge({ status, publishedAt }, (d) => formatDate(d, "dateTime"), now);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        tones[badge.tone],
        className,
      )}
    >
      {badge.label}
    </span>
  );
}
