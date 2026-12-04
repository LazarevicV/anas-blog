"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { publicText } from "@/lib/i18n/sr/public";
import type { TocItem } from "@/lib/types";
import { cn } from "@/lib/utils";

const t = publicText.post;
/** Visina sticky zaglavlja + mali razmak (usklađeno sa scroll-padding-top u globals.css). */
const TOP_OFFSET = 96;

/** Prati koji je naslov trenutno „aktivan" (poslednji koji je prešao gornju ivicu ekrana). */
function useActiveHeading(idsKey: string): [string | null, (id: string) => void] {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = idsKey
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (els.length === 0) return;

    const pick = () => {
      let current: string | null = null;
      for (const el of els) {
        if (el.getBoundingClientRect().top - TOP_OFFSET <= 1) current = el.id;
        else break;
      }
      setActive(current ?? els[0]!.id);
    };

    // Observer okida samo kada naslov pređe liniju ispod zaglavlja: bez rada na svaki scroll event.
    const observer = new IntersectionObserver(pick, {
      rootMargin: `-${TOP_OFFSET}px 0px -55% 0px`,
      threshold: [0, 1],
    });
    els.forEach((el) => observer.observe(el));
    pick();
    return () => observer.disconnect();
  }, [idsKey]);

  return [active, setActive];
}

function scrollToHeading(id: string): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  window.history.replaceState(window.history.state, "", `#${encodeURIComponent(id)}`);
  // Fokus prelazi na naslov (čitači ekrana i tastatura nastavljaju odatle)
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  return true;
}

function TocList({
  items,
  active,
  onSelect,
}: {
  items: TocItem[];
  active: string | null;
  onSelect: (id: string) => void;
}) {
  const minLevel = Math.min(...items.map((i) => i.level));
  return (
    <ol className="space-y-0.5 border-l border-border">
      {items.map((item) => {
        const isActive = item.id === active;
        return (
          <li key={item.id} className="relative">
            <span
              aria-hidden="true"
              className={cn(
                "bg-aurora absolute top-1.5 bottom-1.5 -left-px w-0.5 origin-top rounded-full transition-transform duration-300 ease-(--ease-nordic)",
                isActive ? "scale-y-100" : "scale-y-0",
              )}
            />
            <a
              href={`#${item.id}`}
              aria-current={isActive ? "location" : undefined}
              onClick={(e) => {
                if (scrollToHeading(item.id)) {
                  e.preventDefault();
                  onSelect(item.id);
                }
              }}
              className={cn(
                "block rounded-r-md py-1.5 pr-2 text-sm leading-snug transition-colors duration-200",
                isActive ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
              style={{ paddingLeft: `${0.875 + (item.level - minLevel) * 0.875}rem` }}
            >
              {item.text}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

/** Sadržaj teksta: sticky sa strane na desktopu. */
export function TocDesktop({ items }: { items: TocItem[] }) {
  const [active, setActive] = useActiveHeading(items.map((i) => i.id).join("|"));
  return (
    <nav aria-labelledby="toc-desktop-title">
      <p id="toc-desktop-title" className="mb-3 text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        {t.toc}
      </p>
      <TocList items={items} active={active} onSelect={setActive} />
    </nav>
  );
}

/** Sadržaj teksta: sklopiv na mobilnom (native <details>, radi i bez JS-a). */
export function TocMobile({ items, className }: { items: TocItem[]; className?: string }) {
  const [active, setActive] = useActiveHeading(items.map((i) => i.id).join("|"));
  const detailsRef = useRef<HTMLDetailsElement>(null);
  return (
    <nav aria-label={t.toc} className={className}>
      <details ref={detailsRef} className="group rounded-2xl border border-border bg-card shadow-soft">
        <summary
          className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 font-medium [&::-webkit-details-marker]:hidden"
        >
          <span>{t.toc}</span>
          <ChevronDown
            className="size-5 text-muted-foreground transition-transform duration-200 ease-(--ease-nordic) group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div className="px-4 pb-4">
          <TocList
            items={items}
            active={active}
            onSelect={(id) => {
              setActive(id);
              if (detailsRef.current) detailsRef.current.open = false;
            }}
          />
        </div>
      </details>
    </nav>
  );
}
