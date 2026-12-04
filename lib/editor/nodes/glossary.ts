/**
 * Blok „Rečnik": norveška reč, prevod i napomena (atom čvor, atributi GlossaryAttrs).
 * Izlaz: <aside class="glossary" data-type="glossary"> … <dt lang="nb">reč</dt> … </aside>
 */
import { mergeAttributes, Node } from "@tiptap/core";
import type { DOMOutputSpec } from "@tiptap/pm/model";
import { editorText } from "@/lib/i18n/sr/editor";
import type { GlossaryAttrs } from "@/lib/types/editor";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    glossary: {
      /** Ubacuje blok rečnika na mesto kursora. */
      insertGlossary: (attrs: GlossaryAttrs) => ReturnType;
    };
  }
}

const textOf = (el: HTMLElement, selector: string) => el.querySelector(selector)?.textContent?.trim() || null;

export const Glossary = Node.create({
  name: "glossary",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,
  isolating: true,

  addAttributes() {
    return {
      word: {
        default: "",
        parseHTML: (el) => el.getAttribute("data-word") ?? textOf(el, "dt") ?? "",
        renderHTML: () => ({}),
      },
      translation: {
        default: "",
        parseHTML: (el) => el.getAttribute("data-translation") ?? textOf(el, ".glossary-translation") ?? "",
        renderHTML: () => ({}),
      },
      note: {
        default: null,
        parseHTML: (el) => el.getAttribute("data-note") ?? textOf(el, ".glossary-note"),
        renderHTML: () => ({}),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'aside[data-type="glossary"]' }];
  },

  renderHTML({ node, HTMLAttributes }) {
    const { word, translation, note } = node.attrs as GlossaryAttrs;
    const dl: DOMOutputSpec[] = [
      ["dt", { class: "glossary-word", lang: "nb" }, word || ""],
      ["dd", { class: "glossary-translation" }, translation || ""],
    ];
    if (note) dl.push(["dd", { class: "glossary-note" }, note]);
    return [
      "aside",
      mergeAttributes(HTMLAttributes, {
        class: "glossary",
        "data-type": "glossary",
        "data-word": word || "",
        "data-translation": translation || "",
        ...(note ? { "data-note": note } : {}),
        "aria-label": `${editorText.glossary.label}: ${word || ""}`,
      }),
      ["p", { class: "glossary-label", "aria-hidden": "true" }, editorText.glossary.label],
      ["dl", { class: "glossary-body" }, ...dl],
    ];
  },

  addCommands() {
    return {
      insertGlossary:
        (attrs) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs }),
    };
  },
});
