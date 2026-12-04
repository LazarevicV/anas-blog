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

export { renderConfirmEmail, renderContactNotification } from "./templates";
