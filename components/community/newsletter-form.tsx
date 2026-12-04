"use client";

import { useId } from "react";
import { AuroraBackground } from "@/components/nordic";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { subscribeToNewsletter } from "@/lib/community/newsletter-actions";
import { communityText as c } from "@/lib/i18n/sr/community";
import { cn } from "@/lib/utils";
import { FormStatus, Honeypot, PrivacyNote } from "./form-parts";
import { useActionForm } from "./use-action-form";

/**
 * variant: "hero" (početna, istaknuto), "inline" (kraj teksta), "footer" (podnožje, kompaktno).
 * Prijava radi i bez Resend-a (tada je odmah aktivna).
 */
export interface NewsletterFormProps {
  variant?: "hero" | "inline" | "footer";
  /** Izvor prijave za statistiku (Subscriber.source). */
  source?: string;
  className?: string;
}

export function NewsletterForm({ variant = "inline", source, className }: NewsletterFormProps) {
  const uid = useId();
  const { state, pending, formRef, onSubmit, fieldError } = useActionForm(subscribeToNewsletter);
  const t = c.newsletter;
  const emailId = `${uid}-email`;
  const error = fieldError("email");
  const compact = variant === "footer";

  const form = (
    <form ref={formRef} onSubmit={onSubmit} className="relative space-y-3">
      <Honeypot />
      <input type="hidden" name="source" value={source ?? variant} />
      <div className={cn("flex flex-col gap-2 sm:flex-row", compact && "sm:flex-col lg:flex-row")}>
        <div className="min-w-0 flex-1">
          <Label htmlFor={emailId} className={compact || variant === "hero" ? "sr-only" : "mb-1.5 text-sm"}>
            {t.email}
          </Label>
          <Input
            id={emailId}
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            inputMode="email"
            placeholder={t.placeholder}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${emailId}-error` : undefined}
            className={cn("h-11 bg-background/80 dark:bg-background/60", variant === "hero" && "h-12 text-base")}
          />
        </div>
        <Button
          type="submit"
          disabled={pending}
          className={cn("h-11 px-5 text-base", !compact && "sm:self-end", variant === "hero" && "h-12 px-6")}
        >
          {pending ? t.submitting : t.submit}
        </Button>
      </div>
      {error ? (
        <p id={`${emailId}-error`} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <PrivacyNote prefix={t.notePrefix} className={compact ? "text-xs" : undefined} />
      <FormStatus state={state} />
    </form>
  );

  if (variant === "footer") return <div className={className}>{form}</div>;

  const hero = variant === "hero";
  return (
    <section
      aria-labelledby={`${uid}-title`}
      className={cn(
        "relative isolate overflow-hidden rounded-3xl border border-border bg-card/80 shadow-soft backdrop-blur-sm",
        hero ? "p-6 sm:p-10 lg:p-12" : "p-5 sm:p-7",
        className,
      )}
    >
      {hero ? <AuroraBackground intensity="subtle" /> : null}
      <div className={cn("mx-auto space-y-4", hero ? "max-w-2xl text-center" : "max-w-xl")}>
        {!hero ? <div className="aurora-rule" aria-hidden="true" /> : null}
        <h2 id={`${uid}-title`} className={hero ? "text-3xl sm:text-4xl" : "text-2xl"}>
          {hero ? t.heroTitle : t.inlineTitle}
        </h2>
        <p className={cn("text-muted-foreground", hero && "text-lg")}>{hero ? t.heroText : t.inlineText}</p>
        <div className={hero ? "text-left" : undefined}>{form}</div>
      </div>
    </section>
  );
}
