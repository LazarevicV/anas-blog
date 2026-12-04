import { CalendarDays, Clock } from "lucide-react";
import { publicText } from "@/lib/i18n/sr/public";
import { formatDate, toIsoString } from "@/lib/time";
import { cn } from "@/lib/utils";

/** Datum objave i vreme čitanja (kartice i zaglavlje teksta). */
export function PostMeta({
  publishedAt,
  readingTimeMin,
  className,
}: {
  publishedAt: Date;
  readingTimeMin: number;
  className?: string;
}) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground", className)}>
      <span className="inline-flex items-center gap-1.5">
        <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
        <time dateTime={toIsoString(publishedAt)}>{formatDate(publishedAt)}</time>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Clock className="size-4 shrink-0" aria-hidden="true" />
        {publicText.post.readingTime(readingTimeMin)}
      </span>
    </p>
  );
}
