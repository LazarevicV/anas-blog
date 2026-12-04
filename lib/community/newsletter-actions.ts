"use server";

import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { isEmailConfigured, renderConfirmEmail, sendEmail } from "@/lib/email";
import { communityText as c } from "@/lib/i18n/sr/community";
import { rateLimit } from "@/lib/rate-limit";
import { getIpHash } from "@/lib/request";
import type { ActionResult } from "@/lib/types";
import { absoluteUrl } from "@/lib/utils";
import { fail, failValidation, str } from "./action-helpers";
import { subscribeSchema, tokenSchema } from "./validation";

function newToken(): string {
  return randomBytes(24).toString("base64url");
}

/**
 * Prijava na newsletter. Odgovor ne zavisi od toga da li email već postoji (bez otkrivanja).
 * Sa Resend-om: PENDING + email sa linkom za potvrdu. Bez Resend-a: odmah ACTIVE.
 */
export async function subscribeToNewsletter(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const withEmail = isEmailConfigured();
  const okMessage = withEmail ? c.newsletter.successPending : c.newsletter.successActive;

  if (str(formData, "website") !== "") return { ok: true, data: undefined, message: okMessage };

  const parsed = subscribeSchema.safeParse({
    email: str(formData, "email"),
    source: str(formData, "source") || undefined,
    website: "",
  });
  if (!parsed.success) return failValidation(parsed.error);
  const { email, source } = parsed.data;

  const ipHash = await getIpHash();
  const rl = await rateLimit({ scope: "newsletter", identifier: ipHash, limit: 5, windowSec: 600 });
  if (!rl.ok) return fail(c.rateLimited);

  try {
    const existing = await db.subscriber.findUnique({ where: { email } });

    if (!withEmail) {
      if (!existing) {
        await db.subscriber.create({
          data: { email, status: "ACTIVE", source, confirmedAt: new Date() },
        });
      } else if (existing.status === "UNSUBSCRIBED") {
        await db.subscriber.update({
          where: { id: existing.id },
          data: { status: "ACTIVE", confirmedAt: new Date(), unsubscribedAt: null, confirmToken: null },
        });
      }
      return { ok: true, data: undefined, message: okMessage };
    }

    // Sa email potvrdom.
    if (existing?.status === "ACTIVE") return { ok: true, data: undefined, message: okMessage };

    const confirmToken = newToken();
    if (!existing) {
      await db.subscriber.create({ data: { email, status: "PENDING", confirmToken, source } });
    } else {
      // PENDING (ponovno slanje) ili UNSUBSCRIBED (ponovna prijava).
      await db.subscriber.update({
        where: { id: existing.id },
        data: { status: "PENDING", confirmToken, unsubscribedAt: null },
      });
    }

    const mail = renderConfirmEmail(absoluteUrl(`/newsletter/potvrda?token=${encodeURIComponent(confirmToken)}`));
    const sent = await sendEmail({ to: email, ...mail });
    if (!sent.sent) return fail(c.newsletter.errorGeneric);
    return { ok: true, data: undefined, message: okMessage };
  } catch (err) {
    console.error("[newsletter] prijava nije uspela:", err);
    return fail(c.newsletter.errorGeneric);
  }
}

/** Potvrda prijave (dugme na /newsletter/potvrda, ne automatski na GET). */
export async function confirmSubscription(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const token = tokenSchema.safeParse(str(formData, "token"));
  if (!token.success) return fail(c.newsletterPages.confirmInvalid);

  const sub = await db.subscriber.findUnique({ where: { confirmToken: token.data } });
  if (!sub || sub.status === "UNSUBSCRIBED") return fail(c.newsletterPages.confirmInvalid);
  if (sub.status === "ACTIVE") return { ok: true, data: undefined, message: c.newsletterPages.confirmAlready };

  await db.subscriber.update({ where: { id: sub.id }, data: { status: "ACTIVE", confirmedAt: new Date() } });
  return { ok: true, data: undefined, message: c.newsletterPages.confirmDone };
}

/** Odjava preko unsubscribeToken-a (dugme na /newsletter/odjava). */
export async function unsubscribeFromNewsletter(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const token = tokenSchema.safeParse(str(formData, "token"));
  if (!token.success) return fail(c.newsletterPages.unsubscribeInvalid);

  const sub = await db.subscriber.findUnique({ where: { unsubscribeToken: token.data } });
  if (!sub) return fail(c.newsletterPages.unsubscribeInvalid);
  if (sub.status === "UNSUBSCRIBED")
    return { ok: true, data: undefined, message: c.newsletterPages.unsubscribeAlready };

  await db.subscriber.update({
    where: { id: sub.id },
    data: { status: "UNSUBSCRIBED", unsubscribedAt: new Date(), confirmToken: null },
  });
  return { ok: true, data: undefined, message: c.newsletterPages.unsubscribeDone };
}
