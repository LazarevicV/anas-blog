import { communityText as c } from "@/lib/i18n/sr/community";
import { siteConfig } from "@/lib/site-config";
import { escapeHtml, singleLine } from "./escape";

export interface Rendered {
  subject: string;
  text: string;
  html: string;
}

/** Jednostavan HTML omotač (inline stilovi; email klijenti ne podržavaju CSS promenljive). */
export function layout(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="sr-Latn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:24px;background:#faf8f4;color:#172636;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e5e9;border-radius:12px;padding:28px">
<p style="margin:0 0 16px;font-family:Georgia,serif;font-size:20px;color:#0f2a44"><strong>${escapeHtml(siteConfig.name)}</strong></p>
${bodyHtml}
</div></body></html>`;
}

/** Email sa linkom za potvrdu prijave na newsletter. */
export function renderConfirmEmail(confirmUrl: string): Rendered {
  const subject = c.email.confirmSubject(siteConfig.name);
  const text = `${c.email.confirmIntro}\n\n${confirmUrl}\n\n${c.email.confirmIgnore}\n`;
  const safeUrl = escapeHtml(confirmUrl);
  const html = layout(
    subject,
    `<p style="margin:0 0 16px">${escapeHtml(c.email.confirmIntro)}</p>
<p style="margin:0 0 20px"><a href="${safeUrl}" style="display:inline-block;background:#0f2a44;color:#faf8f4;text-decoration:none;padding:12px 20px;border-radius:8px">${escapeHtml(c.newsletterPages.confirmButton)}</a></p>
<p style="margin:0 0 8px;font-size:14px;color:#556273;word-break:break-all">${safeUrl}</p>
<p style="margin:16px 0 0;font-size:14px;color:#556273">${escapeHtml(c.email.confirmIgnore)}</p>`,
  );
  return { subject, text, html };
}

/** Obaveštenje autorki o novoj kontakt poruci (korisnički podaci su escapovani). */
export function renderContactNotification(msg: {
  name: string;
  email: string;
  subject?: string | null;
  message: string;
}): Rendered {
  const subject = singleLine(c.email.contactSubject(msg.name)).slice(0, 200);
  const lines = [
    c.email.contactIntro,
    "",
    `${c.email.from}: ${singleLine(msg.name)} <${singleLine(msg.email)}>`,
    ...(msg.subject ? [`${c.email.subject}: ${singleLine(msg.subject)}`] : []),
    "",
    msg.message,
    "",
  ];
  const html = layout(
    subject,
    `<p style="margin:0 0 16px">${escapeHtml(c.email.contactIntro)}</p>
<p style="margin:0 0 4px"><strong>${escapeHtml(c.email.from)}:</strong> ${escapeHtml(msg.name)} &lt;${escapeHtml(msg.email)}&gt;</p>
${msg.subject ? `<p style="margin:0 0 4px"><strong>${escapeHtml(c.email.subject)}:</strong> ${escapeHtml(msg.subject)}</p>` : ""}
<div style="margin-top:16px;padding:16px;background:#faf8f4;border-radius:8px;white-space:pre-wrap">${escapeHtml(msg.message)}</div>`,
  );
  return { subject, text: lines.join("\n"), html };
}
