import { editorText } from "@/lib/i18n/sr/editor";
import { cn } from "@/lib/utils";

/**
 * Rezervisan prostor dok se editor ne učita na klijentu (bez skoka layout-a).
 * Koristi se kao `loading` za next/dynamic i dok useEditor ne napravi instancu.
 */
export function EditorSkeleton({ framed = false, className }: { framed?: boolean; className?: string }) {
  return (
    <div
      aria-busy="true"
      aria-label={editorText.loading}
      className={cn(framed && "rounded-xl border bg-card shadow-soft", className)}
    >
      <div className="h-[3.25rem] border-b md:h-10" />
      <div className="min-h-[22rem] space-y-3 px-4 py-6 sm:px-8 sm:py-8">
        <div className="h-5 w-2/3 animate-pulse rounded bg-muted motion-reduce:animate-none" />
        <div className="h-5 w-full animate-pulse rounded bg-muted motion-reduce:animate-none" />
        <div className="h-5 w-5/6 animate-pulse rounded bg-muted motion-reduce:animate-none" />
      </div>
      <div className="h-8 border-t" />
    </div>
  );
}
