"use client";

import type { Editor } from "@tiptap/react";
import { Baseline, Ban, Check, Highlighter } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ToolButton } from "@/components/editor/toolbar/tool-button";
import { highlightPalette, textPalette } from "@/lib/editor/palette";
import { editorText } from "@/lib/i18n/sr/editor";
import { cn } from "@/lib/utils";

const t = editorText.colors;
type ColorName = keyof typeof t.names;

interface ColorMenuProps {
  editor: Editor;
  kind: "text" | "highlight";
  current: string | null;
  disabled?: boolean;
}

/** Popover sa kuriranom paletom (čitljiva u obe teme) i „ukloni boju". */
export function ColorMenu({ editor, kind, current, disabled }: ColorMenuProps) {
  const [open, setOpen] = useState(false);
  const palette = kind === "text" ? textPalette : highlightPalette;
  const label = kind === "text" ? t.text : t.highlight;

  const apply = (value: string | null) => {
    const chain = editor.chain().focus();
    if (kind === "text") (value ? chain.setColor(value) : chain.unsetColor()).run();
    else (value ? chain.setHighlight({ color: value }) : chain.unsetHighlight()).run();
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild disabled={disabled}>
        <ToolButton label={label} shortcut={kind === "highlight" ? "highlight" : undefined} active={Boolean(current)}>
          {kind === "text" ? <Baseline /> : <Highlighter />}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-2.5 bottom-1.5 h-0.5 rounded-full md:inset-x-2 md:bottom-1"
            style={{ background: current ?? "transparent" }}
          />
        </ToolButton>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-auto"
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          editor.commands.focus();
        }}
      >
        <p className="px-1 text-xs font-medium text-muted-foreground">
          {kind === "text" ? t.textHeading : t.highlightHeading}
        </p>
        <div role="group" aria-label={label} className="grid grid-cols-4 gap-1.5">
          {palette.map((color) => {
            const name = t.names[color.key as ColorName];
            const selected = current === color.value;
            return (
              <button
                key={color.key}
                type="button"
                aria-label={name}
                aria-pressed={selected}
                title={name}
                onClick={() => apply(color.value)}
                className={cn(
                  "relative grid size-11 place-items-center rounded-md border text-base font-semibold transition-transform duration-150 ease-(--ease-nordic) hover:scale-105 md:size-9",
                  selected && "ring-2 ring-ring ring-offset-2 ring-offset-popover",
                )}
                style={kind === "text" ? { color: color.value } : { background: color.value }}
              >
                {kind === "text" ? "A" : <span className="text-sm text-foreground">ab</span>}
                {selected && (
                  <Check
                    className="absolute -top-1 -right-1 size-3.5 rounded-full bg-popover text-foreground"
                    aria-hidden
                  />
                )}
              </button>
            );
          })}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="justify-start"
          onClick={() => apply(null)}
          disabled={!current}
        >
          <Ban aria-hidden />
          {kind === "text" ? t.remove : t.removeHighlight}
        </Button>
      </PopoverContent>
    </Popover>
  );
}
