"use client";

import { ArrowRight, BookOpenText, CornerDownLeft, Grid3X3, Languages, Loader2, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { t } from "@/lib/i18n";
import { formatDate } from "@/lib/time";
import type { SiteSearchResults } from "@/lib/types";
import { cn } from "@/lib/utils";

const tx = t.common.searchPalette;
const MIN_CHARS = 2;
const MAX_CHARS = 100;
const DEBOUNCE_MS = 180;

type Item =
  | { kind: "post"; key: string; href: string; title: string; meta: string; excerpt: string }
  | { kind: "word"; key: string; href: string; word: string; translation: string; meta: string; isToday: boolean }
  | { kind: "link"; key: string; href: string; label: string; icon: "blog" | "word" | "ordle" | "all" };

type Status = "idle" | "loading" | "done" | "error";

const QUICK_LINKS: Item[] = [
  { kind: "link", key: "q-blog", href: "/blog", label: t.common.nav.blog, icon: "blog" },
  { kind: "link", key: "q-word", href: "/rec-dana", label: t.common.nav.wordOfTheDay, icon: "word" },
  { kind: "link", key: "q-ordle", href: "/ordle", label: t.common.nav.ordle, icon: "ordle" },
];

const noopSubscribe = () => () => {};
/** "⌘K" na Apple uređajima, "Ctrl K" drugde; null na serveru (prikazuje se tek u browseru). */
function useShortcutLabel(): string | null {
  return useSyncExternalStore(
    noopSubscribe,
    () => (/Mac|iPhone|iPad|iPod/.test(navigator.userAgent) ? "⌘K" : "Ctrl K"),
    () => null,
  );
}

/**
 * Lupa u zaglavlju + Cmd/Ctrl+K: modal koji odmah pretražuje tekstove i reči iz Reči dana.
 * Bez JavaScript-a lupa ostaje običan link ka pretrazi na /blog.
 */
export function SearchPalette() {
  const [open, setOpen] = useState(false);
  const shortcut = useShortcutLabel();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <Button asChild variant="ghost" className="h-9 gap-2 px-2 text-muted-foreground lg:px-3">
        <Link
          href="/blog#pretraga"
          aria-label={tx.open}
          aria-keyshortcuts="Meta+K Control+K"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
            e.preventDefault();
            setOpen(true);
          }}
        >
          <Search className="size-5" aria-hidden="true" />
          {shortcut ? (
            <kbd
              aria-hidden="true"
              className="hidden rounded border border-border bg-muted px-1.5 py-0.5 font-sans text-[0.7rem] font-medium lg:inline"
            >
              {shortcut}
            </kbd>
          ) : null}
        </Link>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          className="top-[8dvh] flex max-h-[84dvh] translate-y-0 flex-col gap-0 overflow-hidden p-0 sm:top-[12dvh] sm:max-w-xl"
        >
          <PaletteBody onClose={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}

function PaletteBody({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const uid = useId();
  const listId = `${uid}-list`;
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [results, setResults] = useState<SiteSearchResults | null>(null);
  const [active, setActive] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const controller = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      controller.current?.abort();
    },
    [],
  );

  function search(value: string) {
    controller.current?.abort();
    const ac = new AbortController();
    controller.current = ac;
    fetch(`/api/search?q=${encodeURIComponent(value)}`, { signal: ac.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        setResults((await res.json()) as SiteSearchResults);
        setStatus("done");
        setActive(0);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setStatus("error");
      });
  }

  function onChange(value: string) {
    setQ(value);
    setActive(0);
    if (timer.current) clearTimeout(timer.current);
    if (value.trim().length < MIN_CHARS) {
      controller.current?.abort();
      setResults(null);
      setStatus("idle");
      return;
    }
    setStatus("loading");
    timer.current = setTimeout(() => search(value.trim()), DEBOUNCE_MS);
  }

  const query = q.trim();
  const hasQuery = query.length >= MIN_CHARS;
  const posts: Item[] = (results?.posts ?? []).map((p) => ({
    kind: "post",
    key: `p-${p.slug}`,
    href: `/blog/${p.slug}`,
    title: p.title,
    excerpt: p.excerpt,
    meta: [p.category, formatDate(p.publishedAt)].filter(Boolean).join(" · "),
  }));
  const words: Item[] = (results?.words ?? []).map((w) => ({
    kind: "word",
    key: `w-${w.id}`,
    href: w.isToday ? "/rec-dana" : "/rec-dana#arhiva",
    word: w.word,
    translation: w.translation,
    meta: [w.partOfSpeech, w.gender].filter(Boolean).join(" · "),
    isToday: w.isToday,
  }));
  const allLink: Item[] = hasQuery
    ? [
        {
          kind: "link",
          key: "all",
          href: `/blog?q=${encodeURIComponent(query)}`,
          label: tx.allResults(query),
          icon: "all",
        },
      ]
    : [];

  const groups: { label: string; items: Item[] }[] = hasQuery
    ? [
        { label: tx.posts, items: posts },
        { label: tx.words, items: words },
        { label: "", items: allLink },
      ].filter((g) => g.items.length > 0)
    : [{ label: tx.quickLinks, items: QUICK_LINKS }];
  const flat = groups.flatMap((g) => g.items);
  const activeIndex = Math.min(active, Math.max(0, flat.length - 1));
  const optionId = (i: number) => `${uid}-opt-${i}`;
  const resultCount = posts.length + words.length;

  useEffect(() => {
    document.getElementById(`${uid}-opt-${activeIndex}`)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, uid]);

  function go(item: Item | undefined) {
    if (!item) return;
    onClose();
    router.push(item.href);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (flat.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((activeIndex + 1) % flat.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((activeIndex - 1 + flat.length) % flat.length);
    } else if (e.key === "Home" && e.ctrlKey) {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End" && e.ctrlKey) {
      e.preventDefault();
      setActive(flat.length - 1);
    } else if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      go(flat[activeIndex]);
    }
  }

  const statusText =
    status === "loading"
      ? tx.searching
      : status === "error"
        ? tx.error
        : hasQuery && status === "done"
          ? resultCount === 0
            ? tx.empty(query)
            : tx.count(resultCount)
          : q.trim().length > 0
            ? tx.minChars
            : "";

  let index = -1;

  return (
    <>
      <DialogTitle className="sr-only">{tx.title}</DialogTitle>
      <DialogDescription className="sr-only">{tx.description}</DialogDescription>

      <div className="flex items-center gap-3 border-b border-border px-4">
        {status === "loading" ? (
          <Loader2 className="size-5 shrink-0 animate-spin text-muted-foreground" aria-hidden="true" />
        ) : (
          <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
        <input
          type="search"
          role="combobox"
          aria-label={tx.inputLabel}
          aria-expanded={flat.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={flat.length > 0 ? optionId(activeIndex) : undefined}
          value={q}
          maxLength={MAX_CHARS}
          placeholder={tx.placeholder}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          className="h-14 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <button
          type="button"
          onClick={onClose}
          className="hidden rounded border border-border bg-muted px-1.5 py-0.5 text-[0.7rem] font-medium text-muted-foreground hover:text-foreground sm:block"
        >
          Esc
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
        <p
          role="status"
          aria-live="polite"
          className={cn("px-3 py-2 text-sm text-muted-foreground", !statusText && "sr-only")}
        >
          {statusText}
        </p>

        <ul id={listId} role="listbox" aria-label={tx.resultsLabel} className="space-y-1">
          {groups.map((g) => (
            <li key={g.label || "more"} role="presentation">
              {g.label ? (
                <p
                  role="presentation"
                  className="px-3 pt-2 pb-1 text-xs font-semibold tracking-[0.12em] text-fjord-soft uppercase"
                >
                  {g.label}
                </p>
              ) : (
                <div role="presentation" className="mx-3 my-1 border-t border-border" />
              )}
              <ul role="group" aria-label={g.label || undefined}>
                {g.items.map((item) => {
                  index++;
                  const i = index;
                  const selected = i === activeIndex;
                  return (
                    <li
                      key={item.key}
                      id={optionId(i)}
                      role="option"
                      aria-selected={selected}
                      onMouseMove={() => active !== i && setActive(i)}
                      onClick={() => go(item)}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2.5 transition-colors",
                        selected ? "bg-accent text-accent-foreground" : "text-foreground",
                      )}
                    >
                      <ItemView item={item} />
                      <CornerDownLeft
                        aria-hidden="true"
                        className={cn("mt-1 size-4 shrink-0 text-muted-foreground", !selected && "invisible")}
                      />
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border bg-muted/50 px-4 py-2.5 text-xs text-muted-foreground">
        <p>{tx.hint}</p>
        <p aria-hidden="true" className="hidden items-center gap-3 sm:flex">
          <span>
            <Kbd>↑</Kbd> <Kbd>↓</Kbd> {tx.hintNavigate}
          </span>
          <span>
            <Kbd>↵</Kbd> {tx.hintOpen}
          </span>
        </p>
      </div>
    </>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border border-border bg-background px-1 py-px font-sans text-[0.7rem]">{children}</kbd>
  );
}

const LINK_ICONS = { blog: BookOpenText, word: Languages, ordle: Grid3X3, all: ArrowRight } as const;

function ItemView({ item }: { item: Item }) {
  if (item.kind === "post") {
    return (
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{item.title}</p>
        <p className="line-clamp-1 text-sm text-muted-foreground">{item.excerpt}</p>
        {item.meta ? <p className="mt-0.5 text-xs text-muted-foreground">{item.meta}</p> : null}
      </div>
    );
  }
  if (item.kind === "word") {
    return (
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span lang="nb" className="font-heading text-lg text-fjord">
            {item.word}
          </span>
          {item.meta ? <span className="text-xs text-muted-foreground italic">{item.meta}</span> : null}
          {item.isToday ? (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[0.7rem] font-medium text-primary">
              {tx.today}
            </span>
          ) : null}
        </p>
        <p className="line-clamp-1 text-sm text-muted-foreground">{item.translation}</p>
      </div>
    );
  }
  const Icon = LINK_ICONS[item.icon];
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="truncate font-medium">{item.label}</span>
    </div>
  );
}
