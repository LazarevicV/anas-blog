/**
 * YouTube embed (atributi { src, start }). `src` se uvek čuva i renderuje kao
 * https://www.youtube-nocookie.com/embed/<id>; nevažeći URL ne daje iframe.
 */
import { Node } from "@tiptap/core";
import { editorText } from "@/lib/i18n/sr/editor";
import { normalizeYoutubeSrc } from "@/lib/editor/youtube";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    youtubeEmbed: {
      /** Ubacuje video; prima bilo koji podržan YouTube URL. Vraća false za nevažeći URL. */
      setYoutube: (options: { src: string; start?: number }) => ReturnType;
    };
  }
}

export const YOUTUBE_IFRAME_ALLOW =
  "accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";

export const Youtube = Node.create({
  name: "youtube",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      src: {
        default: null,
        parseHTML: (el) =>
          normalizeYoutubeSrc((el.tagName === "IFRAME" ? el : el.querySelector("iframe"))?.getAttribute("src")),
        renderHTML: () => ({}),
      },
      start: {
        default: 0,
        renderHTML: () => ({}),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="youtube"]' }, { tag: "div[data-youtube-video]" }];
  },

  renderHTML({ node }) {
    const src = normalizeYoutubeSrc(node.attrs.src, node.attrs.start);
    if (!src) return ["div", { class: "video-embed", "data-type": "youtube" }];
    return [
      "div",
      { class: "video-embed", "data-type": "youtube" },
      [
        "iframe",
        {
          src,
          title: editorText.youtube.iframeTitle,
          loading: "lazy",
          allow: YOUTUBE_IFRAME_ALLOW,
          referrerpolicy: "strict-origin-when-cross-origin",
          allowfullscreen: "true",
        },
      ],
    ];
  },

  addCommands() {
    return {
      setYoutube:
        ({ src, start }) =>
        ({ commands }) => {
          const embed = normalizeYoutubeSrc(src, start);
          if (!embed) return false;
          return commands.insertContent({ type: this.name, attrs: { src: embed, start: 0 } });
        },
    };
  },
});
