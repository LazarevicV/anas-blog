/**
 * UGOVOR između Editora (podagent 2) i Admina (podagent 3) i javnog dela (podagent 1).
 * ZAJEDNIČKI FAJL (Faza 1): menja ga samo orkestrator.
 *
 * Format sadržaja: Tiptap JSON (TiptapDoc) se čuva u Post.content i izvor je istine.
 * Pri svakom čuvanju admin na serveru poziva renderPostContent(doc) (components/editor/server.ts)
 * i upisuje html/text/toc/wordCount/readingTimeMin u Post.
 */
import type { JSONContent } from "@tiptap/core";

export type TiptapDoc = JSONContent & { type: "doc"; content?: JSONContent[] };

export const EMPTY_DOC: TiptapDoc = { type: "doc", content: [{ type: "paragraph" }] };

/**
 * Fiksna imena i atributi posebnih čvorova (serializer, sanitizer i seed se oslanjaju na njih):
 *  - "glossary"  attrs: GlossaryAttrs                 → <aside class="glossary" data-type="glossary"> sa lang="nb" na reči
 *  - "image"     attrs: ImageAttrs                    → <figure><img …><figcaption?></figure>
 *  - "youtube"   attrs: { src: string; start?: number } → samo youtube-nocookie.com iframe
 *  - Standardni: heading(1–4), paragraph, bulletList, orderedList, taskList/taskItem, table*,
 *    blockquote, horizontalRule, codeBlock, hardBreak; markovi: bold, italic, underline, strike,
 *    superscript, subscript, textStyle(color), highlight(color), link, code; textAlign na paragraph/heading.
 */
export interface GlossaryAttrs {
  word: string; // norveška reč
  translation: string; // prevod na srpski
  note?: string | null; // napomena (gramatika, rod, upotreba)
}

export interface ImageAttrs {
  src: string;
  alt: string;
  title?: string | null;
  width?: number | null; // prikazna širina u px (resize u editoru)
  mediaId?: string | null; // MediaAsset.id
  align?: "left" | "center" | "right" | "full" | null;
  caption?: string | null;
}

export interface EditorStats {
  words: number;
  characters: number;
  readingTimeMin: number;
}

export interface UploadedImage {
  mediaId: string;
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface PostEditorProps {
  /** Početni sadržaj; null → prazan dokument. Editor je „uncontrolled" posle mount-a. */
  value: TiptapDoc | null;
  /** Poziva se pri svakoj izmeni (editor sam radi debounce ~300 ms). Admin radi autosave. */
  onChange: (doc: TiptapDoc, stats: EditorStats) => void;
  /** Upload slike (dugme, paste, drag & drop). Admin kompresuje i šalje na UploadThing. */
  onUploadImage: (file: File) => Promise<UploadedImage>;
  /** Otvara medijsku biblioteku; vraća izabranu sliku ili null. */
  onPickImage?: () => Promise<UploadedImage | null>;
  placeholder?: string;
  editable?: boolean;
  className?: string;
  /** Za <label htmlFor> / aria. */
  id?: string;
  "aria-label"?: string;
}

export interface TocItem {
  id: string; // id na <hN> u HTML-u (slug naslova, jedinstven u tekstu)
  text: string;
  level: 2 | 3 | 4; // H1 je naslov teksta; TOC prikazuje H2–H4
}

export interface RenderedContent {
  /** Sanitizovan HTML, sa id atributima na naslovima. */
  html: string;
  /** Čist tekst (pretraga, RSS opis). */
  text: string;
  toc: TocItem[];
  wordCount: number;
  readingTimeMin: number;
}
