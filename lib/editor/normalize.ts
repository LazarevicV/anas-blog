/**
 * Čišćenje Tiptap JSON-a pre renderovanja: izbacuje nepoznate čvorove i markove, nevažeće slike
 * (src mora biti https), nevažeće YouTube adrese, nedozvoljene linkove i boje, i dodeljuje
 * jedinstvene id-jeve naslovima (slug, usklađeno sa TOC-om).
 */
import type { JSONContent } from "@tiptap/core";
import { isAllowedHref } from "@/lib/editor/links";
import { isSafeCssColor } from "@/lib/editor/palette";
import { normalizeYoutubeSrc } from "@/lib/editor/youtube";
import { HEADING_LEVELS, TEXT_ALIGNMENTS } from "@/lib/editor/schema";
import { isImageAlign } from "@/lib/editor/nodes/image";
import type { TocItem } from "@/lib/types/editor";
import { slugify } from "@/lib/utils";

export const NODE_TYPES = new Set([
  "doc",
  "paragraph",
  "text",
  "heading",
  "blockquote",
  "bulletList",
  "orderedList",
  "listItem",
  "taskList",
  "taskItem",
  "codeBlock",
  "hardBreak",
  "horizontalRule",
  "table",
  "tableRow",
  "tableHeader",
  "tableCell",
  "image",
  "youtube",
  "glossary",
]);

export const MARK_TYPES = new Set([
  "bold",
  "italic",
  "underline",
  "strike",
  "code",
  "superscript",
  "subscript",
  "textStyle",
  "highlight",
  "link",
]);

const HTTPS_URL_RE = /^https:\/\/[^\s"'<>]+$/i;
const LANGUAGE_RE = /^[a-z0-9+#-]{1,30}$/i;

export interface HeadingInfo {
  id: string;
  text: string;
  level: number;
}

const str = (v: unknown, max = 2000): string => (typeof v === "string" ? v.slice(0, max) : "");
const posInt = (v: unknown, max: number): number | null => {
  const n = typeof v === "number" ? v : Number.parseInt(String(v ?? ""), 10);
  return Number.isFinite(n) && n > 0 ? Math.min(Math.round(n), max) : null;
};

function inlineText(node: JSONContent): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return " ";
  return (node.content ?? []).map(inlineText).join("");
}

function cleanMarks(marks: JSONContent["marks"]): JSONContent["marks"] {
  if (!Array.isArray(marks)) return undefined;
  const out: NonNullable<JSONContent["marks"]> = [];
  for (const mark of marks) {
    if (!mark || typeof mark.type !== "string" || !MARK_TYPES.has(mark.type)) continue;
    const attrs = mark.attrs ?? {};
    switch (mark.type) {
      case "link":
        if (isAllowedHref(attrs.href)) out.push({ type: "link", attrs: { href: attrs.href.trim() } });
        break;
      case "textStyle":
        if (isSafeCssColor(attrs.color)) out.push({ type: "textStyle", attrs: { color: attrs.color.trim() } });
        break;
      case "highlight":
        out.push(
          isSafeCssColor(attrs.color)
            ? { type: "highlight", attrs: { color: attrs.color.trim() } }
            : { type: "highlight" },
        );
        break;
      default:
        out.push({ type: mark.type });
    }
  }
  return out.length ? out : undefined;
}

/** Vraća očišćenu kopiju dokumenta i naslove (sa id-jevima) u redosledu pojavljivanja. */
export function normalizeDoc(doc: JSONContent): { doc: JSONContent; headings: HeadingInfo[] } {
  const headings: HeadingInfo[] = [];
  const usedIds = new Set<string>();

  const uniqueId = (text: string) => {
    const base = slugify(text) || "sekcija";
    let id = base;
    for (let n = 2; usedIds.has(id); n++) id = `${base}-${n}`;
    usedIds.add(id);
    return id;
  };

  const visit = (node: JSONContent): JSONContent | null => {
    if (!node || typeof node !== "object" || typeof node.type !== "string" || !NODE_TYPES.has(node.type)) return null;
    const attrs = node.attrs ?? {};
    const out: JSONContent = { type: node.type };

    switch (node.type) {
      case "text": {
        const text = str(node.text, 100_000);
        if (!text) return null;
        out.text = text;
        const marks = cleanMarks(node.marks);
        if (marks) out.marks = marks;
        return out;
      }
      case "heading": {
        const level = HEADING_LEVELS.includes(attrs.level) ? (attrs.level as number) : 2;
        const text = inlineText(node).replace(/\s+/g, " ").trim();
        const id = uniqueId(text);
        headings.push({ id, text, level });
        out.attrs = { level, id };
        if (TEXT_ALIGNMENTS.includes(attrs.textAlign)) out.attrs.textAlign = attrs.textAlign;
        break;
      }
      case "paragraph":
        if (TEXT_ALIGNMENTS.includes(attrs.textAlign)) out.attrs = { textAlign: attrs.textAlign };
        break;
      case "orderedList": {
        const start = posInt(attrs.start, 100_000);
        if (start && start !== 1) out.attrs = { start };
        break;
      }
      case "taskItem":
        out.attrs = { checked: attrs.checked === true };
        break;
      case "codeBlock": {
        const language = str(attrs.language, 30);
        if (LANGUAGE_RE.test(language)) out.attrs = { language: language.toLowerCase() };
        break;
      }
      case "tableCell":
      case "tableHeader":
        out.attrs = { colspan: posInt(attrs.colspan, 50) ?? 1, rowspan: posInt(attrs.rowspan, 50) ?? 1 };
        break;
      case "image": {
        const src = str(attrs.src).trim();
        if (!HTTPS_URL_RE.test(src)) return null;
        const width = posInt(attrs.width, 4000);
        out.attrs = {
          src,
          alt: str(attrs.alt, 500).trim(),
          title: str(attrs.title, 300) || null,
          width,
          height: width ? posInt(attrs.height, 10_000) : null,
          mediaId: null,
          align: isImageAlign(attrs.align) ? attrs.align : "center",
          caption: str(attrs.caption, 1000).trim() || null,
        };
        return out;
      }
      case "youtube": {
        const src = normalizeYoutubeSrc(str(attrs.src), posInt(attrs.start, 999_999));
        if (!src) return null;
        out.attrs = { src, start: 0 };
        return out;
      }
      case "glossary": {
        const word = str(attrs.word, 200).trim();
        if (!word) return null;
        out.attrs = {
          word,
          translation: str(attrs.translation, 500).trim(),
          note: str(attrs.note, 1000).trim() || null,
        };
        return out;
      }
    }

    if (Array.isArray(node.content)) {
      const content = node.content.map(visit).filter((c): c is JSONContent => c !== null);
      if (content.length) out.content = content;
    }
    return out;
  };

  const cleaned = visit(doc);
  return {
    doc: cleaned && cleaned.type === "doc" ? cleaned : { type: "doc", content: [{ type: "paragraph" }] },
    headings,
  };
}

/** TOC = naslovi H2–H4 (H1 je naslov teksta). */
export function headingsToToc(headings: HeadingInfo[]): TocItem[] {
  return headings
    .filter((h) => h.level >= 2 && h.level <= 4)
    .map((h) => ({ id: h.id, text: h.text, level: h.level as TocItem["level"] }));
}
