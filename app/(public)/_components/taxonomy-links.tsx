import Link from "next/link";
import type { CategoryRef, TagRef } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Link ka kategoriji (mala oznaka iznad naslova). */
export function CategoryLink({ category, className }: { category: CategoryRef; className?: string }) {
  return (
    <Link
      href={`/kategorije/${category.slug}`}
      className={cn(
        "relative z-10 inline-flex min-h-6 items-center rounded-full text-xs font-semibold tracking-[0.12em] text-fjord-soft uppercase transition-colors hover:text-link",
        className,
      )}
    >
      {category.name}
    </Link>
  );
}

/** Lista oznaka (tagova) kao diskretne „pilule". */
export function TagList({ tags, className, label }: { tags: TagRef[]; className?: string; label?: string }) {
  if (tags.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap gap-2", className)} aria-label={label}>
      {tags.map((tag) => (
        <li key={tag.id}>
          <Link
            href={`/tagovi/${tag.slug}`}
            className="relative z-10 inline-flex min-h-8 items-center rounded-full border border-border bg-background/60 px-3 text-sm text-muted-foreground transition-colors duration-200 hover:border-aurora-teal/60 hover:text-foreground"
          >
            <span aria-hidden="true" className="mr-0.5 text-aurora-teal">
              #
            </span>
            {tag.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
