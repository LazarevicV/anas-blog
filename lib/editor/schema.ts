/**
 * Zajednička šema sadržaja (Tiptap ekstenzije) za editor i serializer.
 * Radi u Node-u bez React-a i DOM-a; klijentski editor je proširuje node view-ovima
 * (components/editor/extensions.ts). Imena čvorova i atributa su deo ugovora (lib/types/editor.ts).
 */
import { Extension, type AnyExtension } from "@tiptap/core";
import { Highlight } from "@tiptap/extension-highlight";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
import { TableKit } from "@tiptap/extension-table";
import { TextAlign } from "@tiptap/extension-text-align";
import { Color, TextStyle } from "@tiptap/extension-text-style";
import { StarterKit } from "@tiptap/starter-kit";
import { isAllowedHref } from "@/lib/editor/links";
import { editorText } from "@/lib/i18n/sr/editor";
import { FigureImage } from "@/lib/editor/nodes/image";
import { Glossary } from "@/lib/editor/nodes/glossary";
import { Youtube } from "@/lib/editor/nodes/youtube";

export const HEADING_LEVELS = [1, 2, 3, 4] as const;
export type HeadingLevel = (typeof HEADING_LEVELS)[number];
export const TEXT_ALIGNMENTS = ["left", "center", "right", "justify"] as const;
export type TextAlignment = (typeof TEXT_ALIGNMENTS)[number];

export interface SchemaOptions {
  /** Pojedinačne ekstenzije koje klijent zamenjuje (npr. verzijom sa React node view-om). */
  overrides?: Partial<Record<"image" | "glossary" | "youtube", AnyExtension>>;
}

/** Sve ekstenzije koje definišu šemu dokumenta. Redosled je bitan samo za prioritet parsiranja. */
export function createSchemaExtensions({ overrides = {} }: SchemaOptions = {}): AnyExtension[] {
  return [
    StarterKit.configure({
      heading: { levels: [...HEADING_LEVELS] },
      link: {
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        defaultProtocol: "https",
        protocols: ["mailto"],
        isAllowedUri: (url) => isAllowedHref(url),
        shouldAutoLink: (url) => isAllowedHref(/^[a-z]+:/i.test(url) ? url : `https://${url}`),
        HTMLAttributes: { rel: null, target: null, class: null },
      },
      codeBlock: { defaultLanguage: null, HTMLAttributes: {} },
    }),
    TextStyle,
    Color,
    Highlight.configure({ multicolor: true }),
    TextAlign.configure({ types: ["heading", "paragraph"], alignments: [...TEXT_ALIGNMENTS] }),
    Subscript,
    Superscript,
    TaskList,
    TaskItem.configure({
      nested: true,
      a11y: { checkboxLabel: (node, checked) => editorText.taskItem.checkboxLabel(node.textContent, checked) },
    }),
    TableKit.configure({ table: { resizable: false, allowTableNodeSelection: true } }),
    overrides.image ?? FigureImage,
    overrides.youtube ?? Youtube,
    overrides.glossary ?? Glossary,
  ];
}

/**
 * Samo za serializer: `id` atribut na naslovima (vrednost upisuje serializer iz slug-a).
 * U editoru ne postoji, pa se id nikad ne čuva u JSON-u.
 */
export const HeadingIds = Extension.create({
  name: "headingIds",
  addGlobalAttributes() {
    return [
      {
        types: ["heading"],
        attributes: {
          id: {
            default: null,
            parseHTML: () => null,
            renderHTML: (attrs) => (typeof attrs.id === "string" && attrs.id ? { id: attrs.id } : {}),
          },
        },
      },
    ];
  },
});
