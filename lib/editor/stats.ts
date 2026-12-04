/**
 * Brojanje teksta, isto za editor (statusna traka) i serializer (wordCount, readingTimeMin).
 * Tekst se normalizuje u NFC, pa se „å" napisano kao a + kružić broji kao jedan znak.
 */
import type { JSONContent } from "@tiptap/core";
import type { EditorStats } from "@/lib/types/editor";

export const WORDS_PER_MINUTE = 200;

const BLOCK_TYPES = new Set([
  "paragraph",
  "heading",
  "blockquote",
  "codeBlock",
  "listItem",
  "taskItem",
  "tableCell",
  "tableHeader",
  "glossary",
  "image",
]);

function walk(node: JSONContent, out: string[]) {
  switch (node.type) {
    case "text":
      if (node.text) out.push(node.text);
      return;
    case "hardBreak":
      out.push("\n");
      return;
    case "glossary": {
      const a = node.attrs ?? {};
      out.push([a.word, a.translation].filter(Boolean).join(" — "));
      if (a.note) out.push(`\n${a.note}`);
      break;
    }
    case "image":
      if (node.attrs?.caption) out.push(String(node.attrs.caption));
      break;
  }
  node.content?.forEach((child) => walk(child, out));
  if (node.type && BLOCK_TYPES.has(node.type)) out.push("\n");
}

/** Čist tekst dokumenta; blokovi su odvojeni novim redom. */
export function docToText(doc: JSONContent): string {
  const out: string[] = [];
  walk(doc, out);
  return out
    .join("")
    .normalize("NFC")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

/** Reč je niz bez razmaka koji sadrži bar jedno slovo ili cifru (crtice i znaci se ne broje). */
export function countWords(text: string): number {
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/** Broj karaktera bez prelaza u novi red (Unicode code points posle NFC). */
export function countCharacters(text: string): number {
  return Array.from(text.normalize("NFC").replace(/\n/g, "")).length;
}

export function readingTimeFor(words: number): number {
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function computeStats(doc: JSONContent): EditorStats & { text: string } {
  const text = docToText(doc);
  const words = countWords(text);
  return { text, words, characters: countCharacters(text), readingTimeMin: readingTimeFor(words) };
}
