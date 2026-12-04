/**
 * STUB (Faza 1) — implementira podagent 2 (Editor). Potpis renderPostContent je FIKSAN.
 * Mora ostati upotrebljiv i van Next-a (seed i scripts/rebuild-content.ts ga zovu kroz tsx),
 * zato ovde NEMA `import "server-only"`.
 */
import { generateHTML } from "@tiptap/html/server";
import StarterKit from "@tiptap/starter-kit";
import sanitizeHtml from "sanitize-html";
import type { JSONContent } from "@tiptap/core";
import type { RenderedContent, TiptapDoc, TocItem } from "@/lib/types/editor";
import { slugify } from "@/lib/utils";

const WORDS_PER_MINUTE = 200;

function collectText(node: JSONContent, out: string[]) {
  if (node.type === "text" && node.text) out.push(node.text);
  node.content?.forEach((c) => collectText(c, out));
  if (node.type && /^(paragraph|heading|listItem|taskItem|blockquote|tableCell|tableHeader)$/.test(node.type))
    out.push("\n");
}

function collectHeadings(doc: TiptapDoc) {
  const headings: { level: number; text: string; id: string }[] = [];
  const used = new Map<string, number>();
  const walk = (n: JSONContent) => {
    if (n.type === "heading") {
      const text: string[] = [];
      collectText(n, text);
      const t = text.join("").trim();
      const base = slugify(t) || "sekcija";
      const k = used.get(base) ?? 0;
      used.set(base, k + 1);
      headings.push({ level: Number(n.attrs?.level ?? 2), text: t, id: k ? `${base}-${k + 1}` : base });
    }
    n.content?.forEach(walk);
  };
  walk(doc);
  return headings;
}

export function renderPostContent(doc: TiptapDoc): RenderedContent {
  const rawHtml = generateHTML(doc, [StarterKit]);
  const headings = collectHeadings(doc);
  let h = 0;
  const html = sanitizeHtml(rawHtml, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(["h1", "h2", "s", "u", "sup", "sub"]),
    allowedAttributes: { a: ["href", "title", "rel", "target"], "*": ["id"] },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      ...Object.fromEntries(
        ["h1", "h2", "h3", "h4"].map((tag) => [
          tag,
          (tagName: string, attribs: sanitizeHtml.Attributes) => ({
            tagName,
            attribs: { ...attribs, id: headings[h++]?.id ?? "" },
          }),
        ]),
      ),
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }),
    },
  });
  const textParts: string[] = [];
  collectText(doc, textParts);
  const text = textParts
    .join("")
    .replace(/\n{2,}/g, "\n")
    .trim();
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const toc: TocItem[] = headings
    .filter((x) => x.level >= 2 && x.level <= 4)
    .map((x) => ({ id: x.id, text: x.text, level: x.level as 2 | 3 | 4 }));
  return { html, text, toc, wordCount, readingTimeMin: Math.max(1, Math.round(wordCount / WORDS_PER_MINUTE)) };
}
