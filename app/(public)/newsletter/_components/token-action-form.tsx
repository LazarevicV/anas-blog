"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { communityText as c } from "@/lib/i18n/sr/community";
import type { ActionResult } from "@/lib/types";

/** Potvrda/odjava jednim klikom na DUGME (ne na GET), jer email skeneri prate linkove. */
export function TokenActionForm({
  token,
  action,
  label,
}: {
  token: string;
  action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult>;
  label: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);

  if (state?.ok) {
    return (
      <div aria-live="polite" role="status" className="space-y-5">
        <p className="rounded-lg border border-success/40 bg-success/10 px-4 py-3">
          <span aria-hidden="true" className="text-success">
            ✓{" "}
          </span>
          {state.message}
        </p>
        <Button asChild variant="outline" className="h-11 px-5 text-base">
          <Link href="/">{c.newsletterPages.backHome}</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <Button type="submit" disabled={pending} className="h-12 px-6 text-base">
        {label}
      </Button>
      <div aria-live="polite" role="status">
        {state && !state.ok ? (
          <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3">{state.error}</p>
        ) : null}
      </div>
    </form>
  );
}
