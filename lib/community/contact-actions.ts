"use server";

import { db } from "@/lib/db";
import { isEmailConfigured, renderContactNotification, sendEmail } from "@/lib/email";
import { communityText as c } from "@/lib/i18n/sr/community";
import { rateLimit } from "@/lib/rate-limit";
import { getIpHash } from "@/lib/request";
import type { ActionResult } from "@/lib/types";
import { fail, failValidation, str } from "./action-helpers";
import { contactSchema } from "./validation";

/** Kontakt forma: čuva poruku u bazi, a ako je Resend podešen šalje i obaveštenje (reply-to = posetilac). */
export async function submitContactMessage(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  if (str(formData, "website") !== "") return { ok: true, data: undefined, message: c.contact.success };

  const parsed = contactSchema.safeParse({
    name: str(formData, "name"),
    email: str(formData, "email"),
    subject: str(formData, "subject") || undefined,
    message: str(formData, "message"),
    website: "",
  });
  if (!parsed.success) return failValidation(parsed.error);
  const input = parsed.data;

  const ipHash = await getIpHash();
  const rl = await rateLimit({ scope: "contact", identifier: ipHash, limit: 3, windowSec: 3600 });
  if (!rl.ok) return fail(c.rateLimited);

  try {
    await db.contactMessage.create({
      data: {
        name: input.name,
        email: input.email,
        subject: input.subject || null,
        message: input.message,
        ipHash,
      },
    });
  } catch (err) {
    console.error("[contact] upis nije uspeo:", err);
    return fail(c.contact.errorGeneric);
  }

  const notifyTo = process.env.CONTACT_NOTIFY_EMAIL?.trim();
  if (notifyTo && isEmailConfigured()) {
    // Greška slanja ne sme da obori tok: poruka je već sačuvana i vidi se u adminu.
    await sendEmail({
      to: notifyTo,
      replyTo: input.email,
      ...renderContactNotification({
        name: input.name,
        email: input.email,
        subject: input.subject,
        message: input.message,
      }),
    });
  }
  return { ok: true, data: undefined, message: c.contact.success };
}
