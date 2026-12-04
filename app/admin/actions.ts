"use server";

import { signOut } from "@/lib/auth/auth";
import { LOGIN_PATH } from "@/lib/auth/redirect";

/** Odjava: briše sesijski kolačić i vraća na prijavu. */
export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: `${LOGIN_PATH}?odjava=1` });
}
