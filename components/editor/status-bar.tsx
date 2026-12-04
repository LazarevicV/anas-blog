"use client";

import { LoaderCircle } from "lucide-react";
import { editorText } from "@/lib/i18n/sr/editor";
import type { EditorStats } from "@/lib/types/editor";

const t = editorText.status;

export function StatusBar({ stats, uploading }: { stats: EditorStats; uploading: number }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t px-3 py-2 text-xs text-muted-foreground tabular-nums">
      <div role="group" aria-label={t.label} className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span>{t.words(stats.words)}</span>
        <span aria-hidden>·</span>
        <span>{t.characters(stats.characters)}</span>
        <span aria-hidden>·</span>
        <span>{t.readingTime(stats.readingTimeMin)}</span>
      </div>
      <p aria-live="polite" className="ml-auto flex items-center gap-1.5">
        {uploading > 0 && (
          <>
            <LoaderCircle className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden />
            {editorText.image.uploading}
            {uploading > 1 && ` (${uploading})`}
          </>
        )}
      </p>
    </div>
  );
}
