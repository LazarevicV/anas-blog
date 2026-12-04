"use client";

import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitComment } from "@/lib/community/comment-actions";
import { communityText as c } from "@/lib/i18n/sr/community";
import { Field, FormStatus, Honeypot, PrivacyNote } from "./form-parts";
import { useActionForm } from "./use-action-form";

export function CommentForm({ postId, postSlug }: { postId: string; postSlug: string }) {
  const uid = useId();
  const { state, pending, formRef, onSubmit, fieldError } = useActionForm(submitComment);
  const t = c.comments;
  const ids = { name: `${uid}-name`, email: `${uid}-email`, body: `${uid}-body` };
  const err = { name: fieldError("authorName"), email: fieldError("authorEmail"), body: fieldError("body") };

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      className="relative space-y-5 rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-7"
      aria-labelledby={`${uid}-title`}
    >
      <h3 id={`${uid}-title`} className="text-xl">
        {t.formTitle}
      </h3>
      <input type="hidden" name="postId" value={postId} />
      <input type="hidden" name="postSlug" value={postSlug} />
      <Honeypot />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={ids.name} label={t.name} error={err.name}>
          <Input
            id={ids.name}
            name="authorName"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            className="h-11"
            aria-invalid={err.name ? true : undefined}
            aria-describedby={err.name ? `${ids.name}-error` : undefined}
          />
        </Field>
        <Field id={ids.email} label={t.email} hint={t.emailHint} error={err.email}>
          <Input
            id={ids.email}
            name="authorEmail"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            className="h-11"
            aria-invalid={err.email ? true : undefined}
            aria-describedby={err.email ? `${ids.email}-error` : `${ids.email}-hint`}
          />
        </Field>
      </div>

      <Field id={ids.body} label={t.body} hint={t.bodyHint} error={err.body}>
        <Textarea
          id={ids.body}
          name="body"
          required
          minLength={3}
          maxLength={2000}
          rows={5}
          className="min-h-32"
          aria-invalid={err.body ? true : undefined}
          aria-describedby={err.body ? `${ids.body}-error` : `${ids.body}-hint`}
        />
      </Field>

      <PrivacyNote prefix={t.notePrefix} suffix={t.noteSuffix} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" disabled={pending} className="h-11 px-5 text-base sm:w-auto">
          {pending ? t.submitting : t.submit}
        </Button>
        <FormStatus state={state} className="sm:flex-1" />
      </div>
    </form>
  );
}
