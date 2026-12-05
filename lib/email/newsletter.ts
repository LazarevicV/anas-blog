import { communityText as c } from "@/lib/i18n/sr/community";
import { siteConfig } from "@/lib/site-config";
import { escapeHtml, singleLine } from "./escape";
import { layout, type Rendered } from "./templates";

/** Sadržaj jednog izdanja newslettera (sve vrednosti su već javni podaci sa sajta). */
export interface NewsletterContent {
  subject: string;
  /** Uvodna poruka autorke (običan tekst; prazni redovi dele pasuse). */
  intro: string | null;
  post: {
    title: string;
    excerpt: string;
    url: string;
    category: string | null;
    coverUrl: string | null;
    coverAlt: string;
  } | null;
  words: {
    word: string;
    pronunciation: string | null;
    partOfSpeech: string | null;
    gender: string | null;
    translation: string;
    exampleNo: string | null;
    exampleSr: string | null;
  }[];
  wordsUrl: string;
}

const MUTED = "#556273";
const FJORD = "#0f2a44";
const BORDER = "#e2e5e9";

function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function button(href: string, label: string): string {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;background:${FJORD};color:#faf8f4;text-decoration:none;padding:12px 20px;border-radius:8px">${escapeHtml(label)}</a>`;
}

function heading(text: string): string {
  return `<h2 style="margin:28px 0 12px;font-family:Georgia,serif;font-size:20px;font-weight:normal;color:${FJORD}">${escapeHtml(text)}</h2>`;
}

/**
 * Newsletter sa novim tekstom i „Rečima nedelje". Svaki primalac dobija svoj link za odjavu.
 * Sav tekst se escapuje (i uvod autorke), pa HTML ne može da se ubaci kroz sadržaj.
 */
export function renderNewsletterEmail(content: NewsletterContent, unsubscribeUrl: string): Rendered {
  const subject = singleLine(content.subject).slice(0, 200);
  const intro = content.intro ? paragraphs(content.intro) : [];
  const parts: string[] = [];
  const text: string[] = [];

  if (intro.length > 0) {
    parts.push(...intro.map((p) => `<p style="margin:0 0 14px;white-space:pre-line">${escapeHtml(p)}</p>`));
    text.push(...intro.flatMap((p) => [p, ""]));
  }

  const post = content.post;
  if (post) {
    parts.push(heading(c.email.newsletterPostHeading));
    if (post.coverUrl) {
      parts.push(
        `<a href="${escapeHtml(post.url)}"><img src="${escapeHtml(post.coverUrl)}" alt="${escapeHtml(post.coverAlt)}" width="504" style="display:block;width:100%;max-width:504px;height:auto;border-radius:10px;margin:0 0 14px;border:0"></a>`,
      );
    }
    if (post.category) {
      parts.push(
        `<p style="margin:0 0 4px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:${MUTED}">${escapeHtml(post.category)}</p>`,
      );
    }
    parts.push(
      `<h3 style="margin:0 0 8px;font-family:Georgia,serif;font-size:22px;font-weight:normal;line-height:1.3"><a href="${escapeHtml(post.url)}" style="color:${FJORD};text-decoration:none">${escapeHtml(post.title)}</a></h3>`,
      `<p style="margin:0 0 16px;color:#33404f">${escapeHtml(post.excerpt)}</p>`,
      `<p style="margin:0 0 8px">${button(post.url, c.email.newsletterReadPost)}</p>`,
    );
    text.push(`${c.email.newsletterPostHeading.toUpperCase()}: ${post.title}`, post.excerpt, post.url, "");
  }

  if (content.words.length > 0) {
    parts.push(heading(c.email.newsletterWordsHeading));
    text.push(`${c.email.newsletterWordsHeading.toUpperCase()}`);
    for (const w of content.words) {
      const grammar = [w.partOfSpeech, w.gender].filter(Boolean).join(" · ");
      parts.push(
        `<div style="padding:12px 0;border-top:1px solid ${BORDER}">
<p style="margin:0"><strong lang="nb" style="font-family:Georgia,serif;font-size:19px;font-weight:normal;color:${FJORD}">${escapeHtml(w.word)}</strong>${w.pronunciation ? ` <span style="color:${MUTED};font-size:14px">${escapeHtml(w.pronunciation)}</span>` : ""}${grammar ? ` <em style="color:${MUTED};font-size:13px">${escapeHtml(grammar)}</em>` : ""}</p>
<p style="margin:2px 0 0">${escapeHtml(w.translation)}</p>
${w.exampleNo ? `<p lang="nb" style="margin:6px 0 0;font-style:italic;color:#33404f">„${escapeHtml(w.exampleNo)}”</p>` : ""}
${w.exampleSr ? `<p style="margin:0;font-size:14px;color:${MUTED}">${escapeHtml(w.exampleSr)}</p>` : ""}
</div>`,
      );
      text.push(
        `- ${w.word}${w.pronunciation ? ` ${w.pronunciation}` : ""}${grammar ? ` (${grammar})` : ""}: ${w.translation}`,
        ...(w.exampleNo ? [`  „${w.exampleNo}”${w.exampleSr ? ` (${w.exampleSr})` : ""}`] : []),
      );
    }
    parts.push(
      `<p style="margin:12px 0 0"><a href="${escapeHtml(content.wordsUrl)}" style="color:${FJORD}">${escapeHtml(c.email.newsletterWordsAll)} →</a></p>`,
    );
    text.push("", `${c.email.newsletterWordsAll}: ${content.wordsUrl}`, "");
  }

  const safeUnsub = escapeHtml(unsubscribeUrl);
  parts.push(
    `<p style="margin:32px 0 0;padding-top:16px;border-top:1px solid ${BORDER};font-size:13px;color:${MUTED}">${escapeHtml(c.email.newsletterFooter(siteConfig.name))} <a href="${safeUnsub}" style="color:${MUTED}">${escapeHtml(c.email.newsletterUnsubscribe)}</a>.</p>`,
  );
  text.push(
    "--",
    c.email.newsletterFooter(siteConfig.name),
    `${c.email.newsletterUnsubscribeText} ${unsubscribeUrl}`,
    "",
  );

  return { subject, html: layout(subject, parts.join("\n")), text: text.join("\n") };
}
