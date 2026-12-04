"use client";

import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitContactMessage } from "@/lib/community/contact-actions";
import { communityText as c } from "@/lib/i18n/sr/community";
import { cn } from "@/lib/utils";
import { Field, FormStatus, Honeypot, PrivacyNote } from "./form-parts";
import { useActionForm } from "./use-action-form";

/** Kontakt forma. Ugrađuje se na /kontakt. */
export interface ContactFormProps {
  className?: string;
}

export function ContactForm({ className }: ContactFormProps) {
  const uid = useId();
  const { state, pending, formRef, onSubmit, fieldError } = useActionForm(submitContactMessage);
  const t = c.contact;
  const ids = { name: `${uid}-name`, email: `${uid}-email`, subject: `${uid}-subject`, message: `${uid}-message` };
  const err = {
    name: fieldError("name"),
    email: fieldError("email"),
    subject: fieldError("subject"),
    message: fieldError("message"),
  };
  const described = (id: string, e?: string) => (e ? `${id}-error` : undefined);

  return (
    <form ref={formRef} onSubmit={onSubmit} className={cn("relative space-y-5", className)}>
      <Honeypot />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={ids.name} label={t.name} error={err.name}>
          <Input
            id={ids.name}
            name="name"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            className="h-11"
            aria-invalid={err.name ? true : undefined}
            aria-describedby={described(ids.name, err.name)}
          />
        </Field>
        <Field id={ids.email} label={t.email} error={err.email}>
          <Input
            id={ids.email}
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            className="h-11"
            aria-invalid={err.email ? true : undefined}
            aria-describedby={described(ids.email, err.email)}
          />
        </Field>
      </div>
      <Field id={ids.subject} label={t.subject} optional error={err.subject}>
        <Input
          id={ids.subject}
          name="subject"
          maxLength={150}
          className="h-11"
          aria-invalid={err.subject ? true : undefined}
          aria-describedby={described(ids.subject, err.subject)}
        />
      </Field>
      <Field id={ids.message} label={t.message} error={err.message}>
        <Textarea
          id={ids.message}
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={7}
          className="min-h-40"
          aria-invalid={err.message ? true : undefined}
          aria-describedby={described(ids.message, err.message)}
        />
      </Field>
      <PrivacyNote prefix={t.notePrefix} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" disabled={pending} className="h-11 px-6 text-base">
          {pending ? t.submitting : t.submit}
        </Button>
        <FormStatus state={state} className="sm:flex-1" />
      </div>
    </form>
  );
}
