"use client";

import type { Editor } from "@tiptap/react";
import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ToolButton } from "@/components/editor/toolbar/tool-button";
import { formatShortcut, SHORTCUTS, useIsMac } from "@/components/editor/shortcuts";
import { HEADING_LEVELS, type HeadingLevel } from "@/lib/editor/schema";
import { editorText } from "@/lib/i18n/sr/editor";
import { cn } from "@/lib/utils";

const t = editorText.block;

export function BlockMenu({ editor, current, disabled }: { editor: Editor; current: string; disabled?: boolean }) {
  const isMac = useIsMac();
  const label = current === "paragraph" ? t.paragraph : t.heading(Number(current.replace("h", "")));

  const setBlock = (value: string) => {
    const chain = editor.chain().focus();
    if (value === "paragraph") chain.setParagraph().run();
    else chain.setHeading({ level: Number(value.replace("h", "")) as HeadingLevel }).run();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={disabled}>
        <ToolButton
          label={`${t.trigger}: ${label}`}
          className="w-auto gap-1 px-2.5 font-medium text-foreground md:w-auto"
        >
          <span className="min-w-[5.5rem] text-left text-sm">{label}</span>
          <ChevronDown className="size-3.5 opacity-60" aria-hidden />
        </ToolButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-auto min-w-56" onCloseAutoFocus={(e) => e.preventDefault()}>
        <DropdownMenuRadioGroup value={current} onValueChange={setBlock}>
          <DropdownMenuRadioItem value="paragraph">
            {t.paragraph}
            <DropdownMenuShortcut className="mr-4">{formatShortcut(SHORTCUTS.paragraph, isMac)}</DropdownMenuShortcut>
          </DropdownMenuRadioItem>
          {HEADING_LEVELS.map((level) => (
            <DropdownMenuRadioItem key={level} value={`h${level}`}>
              <span
                className={cn(
                  "font-heading text-fjord",
                  level === 1 && "text-xl",
                  level === 2 && "text-lg",
                  level === 3 && "text-base",
                  level === 4 && "text-sm font-semibold",
                )}
              >
                {t.heading(level)}
              </span>
              <DropdownMenuShortcut className="mr-4">
                {formatShortcut(SHORTCUTS[`heading${level}`], isMac)}
              </DropdownMenuShortcut>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
