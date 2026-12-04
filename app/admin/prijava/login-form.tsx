"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminText } from "@/lib/i18n/sr/admin";
import type { ActionResult } from "@/lib/types";
import { loginAction } from "./actions";

export function LoginForm({ next, loggedOut }: { next: string; loggedOut: boolean }) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(loginAction, null);
  const [email, setEmail] = useState("");
  const error = state && !state.ok ? state.error : null;
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      {loggedOut && !error ? (
        <p role="status" className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
          {adminText.login.loggedOut}
        </p>
      ) : null}
      <div className="space-y-2">
        <Label htmlFor="email">{adminText.login.email}</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoFocus
          className="h-11"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "login-error" : undefined}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">{adminText.login.password}</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="h-11"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "login-error" : undefined}
        />
      </div>
      <div aria-live="polite" className="min-h-5">
        {error ? (
          <p id="login-error" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
      </div>
      <Button type="submit" className="h-11 w-full" disabled={pending}>
        {pending ? adminText.login.submitting : adminText.login.submit}
      </Button>
    </form>
  );
}
