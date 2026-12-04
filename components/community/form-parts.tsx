import type { ReactNode } from "react";
import Link from "next/link";
import { Label } from "@/components/ui/label";
import { communityText as c } from "@/lib/i18n/sr/community";
import type { ActionResult } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Honeypot: skriveno polje koje ljudi ne vide, a botovi popune. Mora ostati prazno. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Ne popunjavajte ovo polje
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

export function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
  className,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} className="gap-1.5 text-sm">
        {label}
        {optional ? <span className="font-normal text-muted-foreground">({c.contact.subjectOptional})</span> : null}
      </Label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Stalna aria-live oblast: čitači ekrana najavljuju uspeh/grešku kada se tekst pojavi. */
export function FormStatus({ state, className }: { state: ActionResult | null; className?: string }) {
  const ok = state?.ok === true;
  const text = state ? (state.ok ? (state.message ?? "") : state.error) : "";
  return (
    <div aria-live="polite" role="status" className={className}>
      {text ? (
        <p
          className={cn(
            "rounded-lg border px-3 py-2 text-sm",
            ok
              ? "border-success/40 bg-success/10 text-foreground"
              : "border-destructive/40 bg-destructive/10 text-foreground",
          )}
        >
          <span className={ok ? "text-success" : "text-destructive"} aria-hidden="true">
            {ok ? "✓ " : "! "}
          </span>
          {text}
        </p>
      ) : null}
    </div>
  );
}

/** Napomena sa linkom „Politika privatnosti". */
export function PrivacyNote({ prefix, suffix, className }: { prefix: string; suffix?: string; className?: string }) {
  return (
    <p className={cn("text-sm text-muted-foreground", className)}>
      {prefix}{" "}
      <Link href="/privatnost" className="text-link underline underline-offset-4 hover:no-underline">
        {c.privacyLink}
      </Link>
      .{suffix ? ` ${suffix}` : ""}
    </p>
  );
}
