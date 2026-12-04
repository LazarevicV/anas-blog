"use client";

import { AlertCircle, Check, Loader2 } from "lucide-react";
import { adminText } from "@/lib/i18n/sr/admin";
import { formatDate } from "@/lib/time";

export type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; at: string; revision: boolean }
  | { kind: "error"; message: string };

export function SaveIndicator({
  state,
  unsaved,
  onRetry,
}: {
  state: SaveState;
  unsaved: boolean;
  onRetry: () => void;
}) {
  let content: React.ReactNode = null;
  if (state.kind === "saving")
    content = (
      <>
        <Loader2 className="size-3.5 animate-spin" aria-hidden /> {adminText.save.saving}
      </>
    );
  else if (state.kind === "error")
    content = (
      <span className="inline-flex items-center gap-1.5 text-destructive">
        <AlertCircle className="size-3.5" aria-hidden /> {adminText.save.error}: {state.message}
        <button type="button" onClick={onRetry} className="underline underline-offset-2">
          Pokušaj ponovo
        </button>
      </span>
    );
  else if (unsaved) content = <span>{adminText.save.unsaved}</span>;
  else if (state.kind === "saved")
    content = (
      <>
        <Check className="size-3.5 text-success" aria-hidden /> {adminText.save.savedAt(formatDate(state.at, "time"))}
        {state.revision ? <span className="text-muted-foreground"> · nije objavljeno</span> : null}
      </>
    );
  return (
    <p role="status" aria-live="polite" className="inline-flex min-h-5 items-center gap-1.5 text-xs text-muted-foreground">
      {content}
    </p>
  );
}
