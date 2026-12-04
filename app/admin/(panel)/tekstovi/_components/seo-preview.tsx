import { SEO_DESCRIPTION_RECOMMENDED, SEO_TITLE_RECOMMENDED } from "@/lib/admin/validation";
import { siteConfig } from "@/lib/site-config";
import { truncate } from "@/lib/utils";

/** Približan izgled rezultata u pretrazi. */
export function SeoPreview({ title, description, slug }: { title: string; description: string; slug: string }) {
  const host = siteConfig.url.replace(/^https?:\/\//, "").replace(/\/+$/, "");
  return (
    <div className="rounded-lg border bg-background p-4" aria-label="Pregled u pretrazi">
      <p className="truncate text-xs text-muted-foreground">
        {host} › blog › {slug || "…"}
      </p>
      <p className="mt-1 line-clamp-1 text-lg leading-snug text-link">
        {truncate(title || "Naslov teksta", SEO_TITLE_RECOMMENDED + 5)}
      </p>
      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
        {description ? truncate(description, SEO_DESCRIPTION_RECOMMENDED + 5) : "Opis teksta za pretraživače…"}
      </p>
    </div>
  );
}

export function CharCounter({ value, recommended, id }: { value: string; recommended: number; id?: string }) {
  const over = value.length > recommended;
  return (
    <span id={id} className={over ? "text-xs text-warning tabular-nums" : "text-xs text-muted-foreground tabular-nums"}>
      {value.length} / {recommended}
      {over ? " — predugačko za prikaz u pretrazi" : ""}
    </span>
  );
}
