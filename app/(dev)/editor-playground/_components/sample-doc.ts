import type { TiptapDoc } from "@/lib/types/editor";

/** Početni sadržaj playground-a: pokriva sve vrste čvorova i markova. */
export const sampleDoc: TiptapDoc = {
  type: "doc",
  content: [
    { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Ærlig talt: på norsk" }] },
    {
      type: "paragraph",
      content: [
        { type: "text", text: "Norveški ima tri posebna slova: " },
        { type: "text", text: "æ, ø i å", marks: [{ type: "bold" }] },
        { type: "text", text: ". Ovde možeš da isprobaš " },
        { type: "text", text: "kurziv", marks: [{ type: "italic" }] },
        { type: "text", text: ", " },
        { type: "text", text: "podvučeno", marks: [{ type: "underline" }] },
        { type: "text", text: ", " },
        { type: "text", text: "boju", marks: [{ type: "textStyle", attrs: { color: "var(--tc-violet, #6a4ff0)" } }] },
        { type: "text", text: ", " },
        {
          type: "text",
          text: "isticanje",
          marks: [{ type: "highlight", attrs: { color: "var(--hl-mint, #c8f0dc)" } }],
        },
        { type: "text", text: ", H" },
        { type: "text", text: "2", marks: [{ type: "subscript" }] },
        { type: "text", text: "O, m" },
        { type: "text", text: "2", marks: [{ type: "superscript" }] },
        { type: "text", text: " i " },
        { type: "text", text: "link ka NRK", marks: [{ type: "link", attrs: { href: "https://www.nrk.no" } }] },
        { type: "text", text: "." },
      ],
    },
    { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Reč dana" }] },
    {
      type: "glossary",
      attrs: {
        word: "koselig",
        translation: "prijatno, ušuškano, toplo",
        note: "pridev; ključna reč norveške svakodnevice",
      },
    },
    { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "Lista za učenje" }] },
    {
      type: "taskList",
      content: [
        {
          type: "taskItem",
          attrs: { checked: true },
          content: [{ type: "paragraph", content: [{ type: "text", text: "Naučiti izgovor slova å" }] }],
        },
        {
          type: "taskItem",
          attrs: { checked: false },
          content: [
            { type: "paragraph", content: [{ type: "text", text: "Pročitati Ibsenovu „Lutkinu kuću” u originalu" }] },
          ],
        },
      ],
    },
    {
      type: "table",
      content: [
        {
          type: "tableRow",
          content: [
            { type: "tableHeader", content: [{ type: "paragraph", content: [{ type: "text", text: "Norsk" }] }] },
            { type: "tableHeader", content: [{ type: "paragraph", content: [{ type: "text", text: "Srpski" }] }] },
          ],
        },
        {
          type: "tableRow",
          content: [
            { type: "tableCell", content: [{ type: "paragraph", content: [{ type: "text", text: "brød" }] }] },
            { type: "tableCell", content: [{ type: "paragraph", content: [{ type: "text", text: "hleb" }] }] },
          ],
        },
      ],
    },
    {
      type: "blockquote",
      content: [{ type: "paragraph", content: [{ type: "text", text: "Ut på tur, aldri sur." }] }],
    },
    { type: "horizontalRule" },
    {
      type: "paragraph",
      attrs: { textAlign: "center" },
      content: [
        { type: "text", text: "Centriran paragraf sa " },
        { type: "text", text: "kodom", marks: [{ type: "code" }] },
      ],
    },
  ],
};
