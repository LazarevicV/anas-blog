import { Search } from "lucide-react";
import Form from "next/form";
import { publicText } from "@/lib/i18n/sr/public";
import { cn } from "@/lib/utils";

const t = publicText.blog;
export const SEARCH_MAX_LENGTH = 100;

/**
 * GET pretraga (/blog?q=…). Radi i bez JavaScript-a; sa JS-om next/form radi navigaciju na klijentu.
 * id="pretraga" je cilj linka iz zaglavlja (/blog#pretraga). Aktivni filteri se čuvaju kao skrivena polja.
 */
export function SearchForm({
  q = "",
  category,
  tag,
  className,
}: {
  q?: string;
  category?: string;
  tag?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <Form action="/blog" id="pretraga" role="search" aria-label={t.searchLabel} className="scroll-mt-24">
        <label htmlFor="pretraga-q" className="sr-only">
          {t.searchLabel}
        </label>
        <div
          className={cn(
            "flex items-center gap-2 rounded-2xl border border-input bg-card p-1.5 shadow-soft transition-[border-color,box-shadow] duration-200",
            "focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30",
          )}
        >
          <Search className="ml-3 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            key={q}
            id="pretraga-q"
            name="q"
            type="search"
            defaultValue={q}
            maxLength={SEARCH_MAX_LENGTH}
            placeholder={t.searchPlaceholder}
            autoComplete="off"
            spellCheck={false}
            aria-describedby="pretraga-hint"
            className="h-11 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-none"
          />
          {category ? <input type="hidden" name="kategorija" value={category} /> : null}
          {tag ? <input type="hidden" name="tag" value={tag} /> : null}
          <button
            type="submit"
            className="inline-flex h-11 shrink-0 items-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-[background-color,transform] duration-200 hover:bg-primary/85 active:scale-[0.98] sm:px-5"
          >
            {t.searchSubmit}
          </button>
        </div>
        <p id="pretraga-hint" className="mt-2 px-1 text-sm text-muted-foreground">
          {t.searchHint}
        </p>
      </Form>
    </div>
  );
}
