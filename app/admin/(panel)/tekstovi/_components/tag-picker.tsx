"use client";

import { Plus, X } from "lucide-react";
import { useId, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import type { TagRef } from "@/lib/types";
import { cn, slugify } from "@/lib/utils";
import { createTagQuickAction } from "../actions";

const norm = (s: string) => slugify(s, 200);

/** Više tagova, sa predlozima i kreiranjem novog taga na licu mesta (Enter). */
export function TagPicker({
  id,
  value,
  onChange,
  allTags,
  onTagCreated,
}: {
  id: string;
  value: TagRef[];
  onChange: (tags: TagRef[]) => void;
  allTags: TagRef[];
  onTagCreated: (tag: TagRef) => void;
}) {
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [pending, startTransition] = useTransition();
  const selectedIds = useMemo(() => new Set(value.map((t) => t.id)), [value]);

  const q = norm(query);
  const suggestions = useMemo(
    () => allTags.filter((t) => !selectedIds.has(t.id) && (!q || norm(t.name).includes(q))).slice(0, 8),
    [allTags, selectedIds, q],
  );
  const exact = allTags.find((t) => q && (norm(t.name) === q || t.slug === q));
  const canCreate = Boolean(q) && !exact;
  const options: ({ kind: "tag"; tag: TagRef } | { kind: "create" })[] = [
    ...suggestions.map((tag) => ({ kind: "tag" as const, tag })),
    ...(canCreate ? [{ kind: "create" as const }] : []),
  ];

  function add(tag: TagRef) {
    if (!selectedIds.has(tag.id)) onChange([...value, tag]);
    setQuery("");
    setActive(0);
  }

  function create() {
    const name = query.trim();
    if (!name) return;
    startTransition(async () => {
      const res = await createTagQuickAction({ name });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      onTagCreated(res.data);
      add(res.data);
    });
  }

  function choose(index: number) {
    const opt = options[index];
    if (!opt) return;
    if (opt.kind === "tag") add(opt.tag);
    else create();
  }

  const showList = open && options.length > 0;

  return (
    <div className="space-y-2">
      {value.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5" aria-label="Izabrani tagovi">
          {value.map((t) => (
            <li
              key={t.id}
              className="inline-flex items-center gap-1 rounded-full border bg-secondary py-0.5 pr-1 pl-2.5 text-xs"
            >
              {t.name}
              <button
                type="button"
                onClick={() => onChange(value.filter((x) => x.id !== t.id))}
                className="inline-flex size-6 items-center justify-center rounded-full hover:bg-muted"
                aria-label={`Ukloni tag ${t.name}`}
              >
                <X className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="relative">
        <input
          id={id}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList ? `${listId}-${active}` : undefined}
          value={query}
          disabled={pending}
          placeholder="Dodaj tag i pritisni Enter"
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(0);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              setActive((a) => Math.min(a + 1, options.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              if (exact && !selectedIds.has(exact.id) && !showList) add(exact);
              else if (showList) choose(active);
              else if (exact) setQuery("");
            } else if (e.key === "Escape") {
              setOpen(false);
            } else if (e.key === "Backspace" && !query && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          className="h-10 w-full rounded-lg border border-input bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
        />
        {showList ? (
          <ul
            id={listId}
            role="listbox"
            className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border bg-popover p-1 text-sm shadow-lift"
          >
            {options.map((opt, i) => (
              <li
                key={opt.kind === "tag" ? opt.tag.id : "__create"}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(i);
                }}
                onMouseEnter={() => setActive(i)}
                className={cn(
                  "flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-2",
                  i === active && "bg-accent text-accent-foreground",
                )}
              >
                {opt.kind === "tag" ? (
                  opt.tag.name
                ) : (
                  <>
                    <Plus className="size-3.5" /> Napravi tag „{query.trim()}“
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
