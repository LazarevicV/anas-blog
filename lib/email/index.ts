import "server-only";
import { Resend } from "resend";

/**
 * Tanak omotač oko Resend-a. Bez RESEND_API_KEY / EMAIL_FROM ne radi ništa i NIKAD ne ruši tok:
 * vraća { sent: false, reason: "not-configured" }. Greške slanja se hvataju i samo loguju.
 */
export interface SendEmailInput {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
  headers?: Record<string, string>;
}

export type SendEmailResult =
  { sent: true; id: string | null } | { sent: false; reason: "not-configured" | "error"; error?: string };

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim());
}

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !from) return { sent: false, reason: "not-configured" };

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
      replyTo: input.replyTo,
      headers: input.headers,
    });
    if (error) {
      console.error("[email] Slanje nije uspelo:", error.message);
      return { sent: false, reason: "error", error: error.message };
    }
    return { sent: true, id: data?.id ?? null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[email] Slanje nije uspelo:", message);
    return { sent: false, reason: "error", error: message };
  }
}

export interface SendBatchResult {
  sent: number;
  failed: number;
  error?: string;
}

/** Resend prima najviše 100 poruka po batch zahtevu. */
export const EMAIL_BATCH_SIZE = 100;

/**
 * Šalje do EMAIL_BATCH_SIZE personalizovanih poruka jednim zahtevom (Resend batch API).
 * `idempotencyKey` sprečava dupli prijem ako se isti zahtev ponovi. Greške se samo loguju.
 */
export async function sendEmailBatch(
  emails: (Omit<SendEmailInput, "to"> & { to: string })[],
  idempotencyKey?: string,
): Promise<SendBatchResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !from) return { sent: 0, failed: emails.length, error: "not-configured" };
  if (emails.length === 0) return { sent: 0, failed: 0 };
  if (emails.length > EMAIL_BATCH_SIZE) throw new Error(`Batch može imati najviše ${EMAIL_BATCH_SIZE} poruka.`);

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.batch.send(
      emails.map((e) => ({
        from,
        to: e.to,
        subject: e.subject,
        text: e.text,
        html: e.html,
        replyTo: e.replyTo,
        headers: e.headers,
      })),
      idempotencyKey ? { idempotencyKey } : undefined,
    );
    if (error) {
      console.error("[email] Batch slanje nije uspelo:", error.message);
      return { sent: 0, failed: emails.length, error: error.message };
    }
    const sent = data?.data.length ?? 0;
    return { sent, failed: emails.length - sent };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[email] Batch slanje nije uspelo:", message);
    return { sent: 0, failed: emails.length, error: message };
  }
}

export { renderConfirmEmail, renderContactNotification } from "./templates";
export { renderNewsletterEmail, type NewsletterContent } from "./newsletter";
