/**
 * Slika kao <figure>: atributi ImageAttrs (+ height i privremeni uploadId u editoru).
 * Izlaz: <figure class="image-figure align-…"><img …><figcaption?></figure>
 */
import { Node } from "@tiptap/core";
import type { ImageAttrs } from "@/lib/types/editor";

export type ImageAlign = NonNullable<ImageAttrs["align"]>;
export const IMAGE_ALIGNS: readonly ImageAlign[] = ["left", "center", "right", "full"];

export interface FigureImageAttrs extends ImageAttrs {
  height?: number | null;
  /** Samo u editoru, dok traje upload (ne renderuje se). */
  uploadId?: string | null;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    figureImage: {
      /** Ubacuje sliku na mesto kursora. */
      insertImage: (attrs: Partial<FigureImageAttrs> & { src: string }) => ReturnType;
    };
  }
}

const imgOf = (el: HTMLElement): HTMLElement | null => (el.tagName === "IMG" ? el : el.querySelector("img"));

const toInt = (value: unknown): number | null => {
  const n = typeof value === "number" ? value : Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
};

export const isImageAlign = (v: unknown): v is ImageAlign => IMAGE_ALIGNS.includes(v as ImageAlign);

export const FigureImage = Node.create({
  name: "image",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      src: { default: null, parseHTML: (el) => imgOf(el)?.getAttribute("src") ?? null },
      alt: { default: "", parseHTML: (el) => imgOf(el)?.getAttribute("alt") ?? "" },
      title: { default: null, parseHTML: (el) => imgOf(el)?.getAttribute("title") ?? null },
      width: { default: null, parseHTML: (el) => toInt(imgOf(el)?.getAttribute("width")) },
      height: { default: null, parseHTML: (el) => toInt(imgOf(el)?.getAttribute("height")) },
      mediaId: { default: null, parseHTML: (el) => imgOf(el)?.getAttribute("data-media-id") ?? null },
      align: {
        default: "center",
        parseHTML: (el) => {
          const v = el.getAttribute("data-align");
          return isImageAlign(v) ? v : "center";
        },
      },
      caption: {
        default: null,
        parseHTML: (el) => el.querySelector("figcaption")?.textContent?.trim() || null,
      },
      uploadId: { default: null, rendered: false, parseHTML: () => null },
    };
  },

  parseHTML() {
    return [{ tag: 'figure[data-type="image"]' }, { tag: "img[src]" }];
  },

  renderHTML({ node }) {
    const a = node.attrs as FigureImageAttrs;
    const align: ImageAlign = isImageAlign(a.align) ? a.align : "center";
    const width = toInt(a.width);
    const height = width ? toInt(a.height) : null;
    const img: Record<string, string> = { src: a.src ?? "", alt: a.alt ?? "", loading: "lazy", decoding: "async" };
    if (a.title) img.title = a.title;
    if (width) img.width = String(width);
    if (width && height) img.height = String(height);
    if (a.mediaId) img["data-media-id"] = a.mediaId;
    const figure: Record<string, string> = {
      class: `image-figure align-${align}`,
      "data-type": "image",
      "data-align": align,
    };
    return a.caption ? ["figure", figure, ["img", img], ["figcaption", a.caption]] : ["figure", figure, ["img", img]];
  },

  addCommands() {
    return {
      insertImage:
        (attrs) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs }),
    };
  },
});
