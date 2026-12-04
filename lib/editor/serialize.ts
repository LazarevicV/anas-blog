/**
 * Tiptap JSON → sanitizovan HTML, čist tekst, TOC i statistika (ugovor: renderPostContent).
 * Mora ostati upotrebljiv i van Next-a (seed i scripts/rebuild-content.ts ga zovu kroz tsx),
 * zato ovde NEMA `import "server-only"` i nema React-a.
 */
import { generateHTML } from "@tiptap/html/server";
import { HeadingIds, createSchemaExtensions } from "@/lib/editor/schema";
import { headingsToToc, normalizeDoc } from "@/lib/editor/normalize";
import { sanitizeContentHtml, wrapTables } from "@/lib/editor/sanitize";
import { computeStats } from "@/lib/editor/stats";
import { editorText } from "@/lib/i18n/sr/editor";
import type { RenderedContent, TiptapDoc } from "@/lib/types/editor";

let extensions: ReturnType<typeof createSchemaExtensions> | null = null;
const getExtensions = () => (extensions ??= [...createSchemaExtensions(), HeadingIds]);

export function renderPostContent(doc: TiptapDoc): RenderedContent {
  const { doc: clean, headings } = normalizeDoc(doc ?? { type: "doc" });
  const raw = generateHTML(clean, getExtensions());
  const html = wrapTables(
    sanitizeContentHtml(raw, { siteUrl: process.env.NEXT_PUBLIC_SITE_URL }),
    editorText.table.regionLabel,
  );
  const { text, words, readingTimeMin } = computeStats(clean);
  return { html, text, toc: headingsToToc(headings), wordCount: words, readingTimeMin };
}
