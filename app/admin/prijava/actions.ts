"use server";

import { AuthError, CredentialsSignin } from "next-auth";
import { redirect } from "next/navigation";
import { z } from "zod";
import { signIn } from "@/lib/auth/auth";
import { safeAdminRedirect } from "@/lib/auth/redirect";
import { adminText } from "@/lib/i18n/sr/admin";
import type { ActionResult } from "@/lib/types";

const loginSchema = z.object({
  email: z.string().trim().min(1).max(254),
  password: z.string().min(1).max(256),
  next: z.string().max(512).optional(),
});

export async function loginAction(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });
  if (!parsed.success) return { ok: false, error: adminText.login.invalid };

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof CredentialsSignin && error.code === "rate_limited")
      return { ok: false, error: adminText.login.rateLimited };
    if (error instanceof AuthError) return { ok: false, error: adminText.login.invalid };
    throw error;
  }
  redirect(safeAdminRedirect(parsed.data.next));
}
