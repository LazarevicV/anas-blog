"use server";

import { revalidatePath } from "next/cache";
import { newsletterSchema } from "@/lib/admin/validation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { EMAIL_BATCH_SIZE, isEmailConfigured, renderNewsletterEmail, sendEmail, sendEmailBatch } from "@/lib/email";
import {
  buildNewsletterContent,
  oneClickUnsubscribeUrl,
  siteUrlProblem,
  unsubscribePageUrl,
} from "@/lib/newsletter/compose";
import type { ActionResult } from "@/lib/types";
import { toFieldErrors } from "@/lib/validation/common";

const PREVIEW_TOKEN = "primer-linka-za-odjavu";
/** Zaštita od duplog slanja (dupli klik, ponovljen zahtev). */
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;
/** Resend dozvoljava ~2 zahteva u sekundi. */
const BATCH_PAUSE_MS = 600;

async function prepare(input: unknown) {
  const parsed = newsletterSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      result: { ok: false as const, error: "Proverite označena polja.", fieldErrors: toFieldErrors(parsed.error) },
    };
  }
  const built = await buildNewsletterContent(parsed.data);
  if (!built.ok) return { ok: false as const, result: { ok: false as const, error: built.error } };
  return { ok: true as const, input: parsed.data, content: built.content };
}

/** Pregled pisma (HTML za iframe) sa primerom linka za odjavu. */
export async function previewNewsletterAction(
  input: unknown,
): Promise<ActionResult<{ subject: string; html: string; wordCount: number }>> {
  await requireAdmin();
  const p = await prepare(input);
  if (!p.ok) return p.result;
  const mail = renderNewsletterEmail(p.content, unsubscribePageUrl(PREVIEW_TOKEN));
  return { ok: true, data: { subject: mail.subject, html: mail.html, wordCount: p.content.words.length } };
}

/** Probno pismo samo na email prijavljene administratorke. */
export async function sendTestNewsletterAction(input: unknown): Promise<ActionResult> {
  const session = await requireAdmin();
  if (!isEmailConfigured()) return { ok: false, error: "Slanje email-a nije podešeno (RESEND_API_KEY i EMAIL_FROM)." };
  const p = await prepare(input);
  if (!p.ok) return p.result;

  const mail = renderNewsletterEmail(p.content, unsubscribePageUrl(PREVIEW_TOKEN));
  const res = await sendEmail({ to: session.email, ...mail, subject: `[Proba] ${mail.subject}` });
  if (!res.sent) return { ok: false, error: `Probno pismo nije poslato${res.error ? `: ${res.error}` : "."}` };
  return { ok: true, data: undefined, message: `Probno pismo je poslato na ${session.email}.` };
}

/** Slanje izdanja svim aktivnim pretplatnicima; svako dobija svoj link za odjavu. */
export async function sendNewsletterAction(input: unknown): Promise<ActionResult<{ sent: number; failed: number }>> {
  await requireAdmin();
  if (!isEmailConfigured()) return { ok: false, error: "Slanje email-a nije podešeno (RESEND_API_KEY i EMAIL_FROM)." };
  const urlProblem = siteUrlProblem();
  if (urlProblem) return { ok: false, error: urlProblem };

  const p = await prepare(input);
  if (!p.ok) return p.result;

  const recent = await db.newsletterIssue.findFirst({
    where: { sentAt: { gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) }, subject: p.content.subject },
    select: { id: true },
  });
  if (recent) return { ok: false, error: "Pismo sa ovim naslovom je poslato pre manje od 10 minuta." };

  const subscribers = await db.subscriber.findMany({
    where: { status: "ACTIVE" },
    select: { email: true, unsubscribeToken: true },
    orderBy: { createdAt: "asc" },
  });
  if (subscribers.length === 0) return { ok: false, error: "Nema aktivnih pretplatnika." };

  const issue = await db.newsletterIssue.create({
    data: {
      subject: p.content.subject,
      intro: p.input.intro,
      postId: p.input.postId,
      wordCount: p.content.words.length,
      recipientCount: subscribers.length,
    },
    select: { id: true },
  });

  let sent = 0;
  let failed = 0;
  for (let i = 0; i < subscribers.length; i += EMAIL_BATCH_SIZE) {
    if (i > 0) await new Promise((r) => setTimeout(r, BATCH_PAUSE_MS));
    const chunk = subscribers.slice(i, i + EMAIL_BATCH_SIZE);
    const res = await sendEmailBatch(
      chunk.map((s) => {
        const mail = renderNewsletterEmail(p.content, unsubscribePageUrl(s.unsubscribeToken));
        return {
          to: s.email,
          ...mail,
          headers: {
            "List-Unsubscribe": `<${oneClickUnsubscribeUrl(s.unsubscribeToken)}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        };
      }),
      `newsletter-${issue.id}-${i / EMAIL_BATCH_SIZE}`,
    );
    sent += res.sent;
    failed += res.failed;
  }

  await db.newsletterIssue.update({ where: { id: issue.id }, data: { failedCount: failed } });
  revalidatePath("/admin/newsletter");

  if (sent === 0)
    return { ok: false, error: "Slanje nije uspelo ni za jednog pretplatnika. Proverite Resend podešavanja." };
  return {
    ok: true,
    data: { sent, failed },
    message:
      failed > 0
        ? `Poslato ${sent} od ${sent + failed} pisama (${failed} neuspešno).`
        : `Pismo je poslato na ${sent} adresa.`,
  };
}
