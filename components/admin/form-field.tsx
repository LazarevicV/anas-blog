import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** Labela + polje + pomoćni tekst + greška (povezani preko aria-describedby). */
export function FormField({
  id,
  label,
  hint,
  error,
  className,
  children,
}: {
  id: string;
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: string;
  className?: string;
  children: (describedBy: string | undefined, invalid: boolean) => React.ReactNode;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children(describedBy, Boolean(error))}
      {hint ? (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Prva poruka greške za polje iz ActionResult.fieldErrors. */
export function firstError(errors: Record<string, string[] | undefined> | undefined, key: string): string | undefined {
  return errors?.[key]?.[0];
}
