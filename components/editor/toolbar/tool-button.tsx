"use client";

import { Toolbar as ToolbarPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatShortcut, SHORTCUTS, useIsMac, type ShortcutKey } from "@/components/editor/shortcuts";
import { cn } from "@/lib/utils";

export const TOOL_BUTTON_CLASS =
  "size-11 shrink-0 text-muted-foreground hover:text-foreground md:size-8 aria-pressed:bg-accent aria-pressed:text-accent-foreground data-[state=open]:bg-muted data-[state=open]:text-foreground";

export interface ToolButtonProps extends Omit<ComponentProps<"button">, "children"> {
  label: string;
  shortcut?: ShortcutKey;
  /** Za dugmad koja uključuju/isključuju stanje (aria-pressed). */
  active?: boolean;
  children: ReactNode;
}

/**
 * Dugme u traci: ikonica sa aria-label, tooltip sa prečicom (⌘/Ctrl), aria-pressed za aktivno stanje,
 * i član Radix Toolbar-a (strelice levo/desno, Home/End). Prosleđuje props, pa radi i kao asChild
 * okidač za Popover/Dialog/DropdownMenu.
 */
export function ToolButton({
  label,
  shortcut,
  active,
  className,
  children,
  ref,
  onMouseDown,
  ...rest
}: ToolButtonProps) {
  const isMac = useIsMac();
  const hint = shortcut ? formatShortcut(SHORTCUTS[shortcut], isMac) : null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <ToolbarPrimitive.Button asChild>
          <Button
            ref={ref}
            type="button"
            variant="ghost"
            size="icon"
            aria-label={label}
            aria-keyshortcuts={
              shortcut ? SHORTCUTS[shortcut].replace("Mod", isMac ? "Meta" : "Control").replace(/-/g, "+") : undefined
            }
            aria-pressed={active === undefined ? undefined : active}
            className={cn(TOOL_BUTTON_CLASS, className)}
            onMouseDown={(e) => {
              // zadrži selekciju u editoru
              if (!rest["aria-haspopup"]) e.preventDefault();
              onMouseDown?.(e);
            }}
            {...rest}
          >
            {children}
          </Button>
        </ToolbarPrimitive.Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={6}>
        <span>{label}</span>
        {hint && <kbd className="font-sans text-[0.7rem] opacity-70">{hint}</kbd>}
      </TooltipContent>
    </Tooltip>
  );
}

export function ToolbarGroup({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex shrink-0 items-center gap-0.5", className)}>
      {children}
    </div>
  );
}

export function ToolbarDivider() {
  return <ToolbarPrimitive.Separator className="mx-1 h-6 w-px shrink-0 bg-border" />;
}
