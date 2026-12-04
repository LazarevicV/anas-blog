import { X } from "lucide-react";
import Link from "next/link";
import { publicText } from "@/lib/i18n/sr/public";
import type { CategoryWithCount, TagWithCount } from "@/lib/types";
import { cn } from "@/lib/utils";

const t = publicText.blog;

export interface BlogQuery {
  q?: string;
  kategorija?: string;
  tag?: string;
}

/** /blog URL sa datim filterima (bez stranice: promena filtera vraća na prvu stranu). */
export function blogHref(query: BlogQuery): string {
  const sp = new URLSearchParams();
  if (query.q) sp.set("q", query.q);
  if (query.kategorija) sp.set("kategorija", query.kategorija);
  if (query.tag) sp.set("tag", query.tag);
  const qs = sp.toString();
  return qs ? `/blog?${qs}` : "/blog";
}

const chip =
  "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-[background-color,border-color,color] duration-200";
const chipIdle = "border-border bg-background/60 text-muted-foreground hover:border-aurora-teal/60 hover:text-foreground";
const chipActive = "border-primary bg-primary text-primary-foreground";

/** Filteri po kategoriji i oznaci (linkovi; ponovni klik na aktivni filter ga uklanja). */
export function BlogFilters({
  query,
  categories,
  tags,
}: {
  query: BlogQuery;
  categories: CategoryWithCount[];
  tags: TagWithCount[];
}) {
  return (
    <div className="space-y-5">
      <nav aria-label={t.filterCategory}>
        <p className="mb-2 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase" aria-hidden="true">
          {t.filterCategory}
        </p>
        <ul className="flex flex-wrap gap-2">
          <li>
            <Link
              href={blogHref({ ...query, kategorija: undefined })}
              scroll={false}
              aria-current={!query.kategorija ? "true" : undefined}
              className={cn(chip, !query.kategorija ? chipActive : chipIdle)}
            >
              {t.allCategories}
            </Link>
          </li>
          {categories.map((c) => {
            const active = query.kategorija === c.slug;
            return (
              <li key={c.id}>
                <Link
                  href={blogHref({ ...query, kategorija: active ? undefined : c.slug })}
                  scroll={false}
                  aria-current={active ? "true" : undefined}
                  className={cn(chip, active ? chipActive : chipIdle)}
                >
                  {c.name}
                  <span className={cn("text-xs tabular-nums", active ? "opacity-80" : "opacity-70")}>
                    {c.postCount}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {tags.length > 0 ? (
        <nav aria-label={t.filterTag}>
          <p className="mb-2 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase" aria-hidden="true">
            {t.filterTag}
          </p>
          <ul className="flex flex-wrap gap-2">
            {tags.map((tag) => {
              const active = query.tag === tag.slug;
              return (
                <li key={tag.id}>
                  <Link
                    href={blogHref({ ...query, tag: active ? undefined : tag.slug })}
                    scroll={false}
                    aria-current={active ? "true" : undefined}
                    className={cn(chip, "min-h-9 px-3", active ? chipActive : chipIdle)}
                  >
                    <span aria-hidden="true" className={active ? "" : "text-aurora-teal"}>
                      #
                    </span>
                    {tag.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}

/** Aktivni filteri sa dugmićima za uklanjanje pojedinačno ili svih odjednom. */
export function ActiveFilters({
  query,
  categoryName,
  tagName,
}: {
  query: BlogQuery;
  categoryName?: string;
  tagName?: string;
}) {
  const items: { key: keyof BlogQuery; label: string }[] = [];
  if (query.q) items.push({ key: "q", label: t.queryLabel(query.q) });
  if (query.kategorija) items.push({ key: "kategorija", label: categoryName ?? query.kategorija });
  if (query.tag) items.push({ key: "tag", label: `#${tagName ?? query.tag}` });
  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <ul className="flex flex-wrap gap-2" aria-label={t.activeFilters}>
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={blogHref({ ...query, [item.key]: undefined })}
              scroll={false}
              aria-label={t.removeFilter(item.label)}
              className="group inline-flex min-h-9 items-center gap-1.5 rounded-full bg-accent py-1 pr-2 pl-3.5 text-sm text-accent-foreground transition-colors hover:bg-muted"
            >
              {item.label}
              <X
                className="size-4 rounded-full opacity-70 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
      {items.length > 1 ? (
        <Link
          href="/blog"
          scroll={false}
          className="inline-flex min-h-9 items-center rounded-md px-2 text-sm text-link underline-offset-4 hover:underline"
        >
          {t.clearAll}
        </Link>
      ) : null}
    </div>
  );
}
