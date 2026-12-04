"use client";

import { useActionState, useEffect, useRef, useTransition, type FormEvent } from "react";
import type { ActionResult } from "@/lib/types";

/**
 * Zajednička logika javnih formi. Šalje FormData ručno (umesto `action={…}`) da React ne bi
 * poništio polja kada validacija ne prođe; polja se brišu tek posle uspeha.
 */
export function useActionForm(action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult>) {
  const [state, formAction] = useActionState(action, null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fd = new FormData(event.currentTarget);
    startTransition(() => formAction(fd));
  }

  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  const fieldError = (name: string) => (state && !state.ok ? state.fieldErrors?.[name]?.[0] : undefined);
  return { state, pending, formRef, onSubmit, fieldError };
}
