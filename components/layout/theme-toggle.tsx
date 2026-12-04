"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";

/** Prekidač svetla/tamna tema. Ikone se menjaju preko CSS-a (bez hydration mismatch-a). */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      className={className}
      aria-label={t.common.theme.toggle}
      title={t.common.theme.toggle}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="size-5 transition-transform duration-300 ease-(--ease-nordic) dark:scale-0 dark:-rotate-90" />
      <Moon className="absolute size-5 scale-0 rotate-90 transition-transform duration-300 ease-(--ease-nordic) dark:scale-100 dark:rotate-0" />
    </Button>
  );
}
