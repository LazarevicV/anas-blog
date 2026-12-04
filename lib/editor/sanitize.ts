/**
 * Stroga allowlista za HTML sadržaja tekstova (sanitize-html). Primenjuje se na izlaz serializera
 * kao druga linija odbrane: čak i da šema proizvede nešto neočekivano, ovde prolazi samo ono što
 * javni prikaz zaista koristi.
 */
import sanitizeHtml from "sanitize-html";
import { isAllowedHref, isExternalHref } from "@/lib/editor/links";
import { CSS_COLOR_RE } from "@/lib/editor/palette";
import { YOUTUBE_EMBED_RE } from "@/lib/editor/youtube";
import { YOUTUBE_IFRAME_ALLOW } from "@/lib/editor/nodes/youtube";

const ALIGN_RE = /^(?:left|center|right|justify)$/;
const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const INT_RE = /^[1-9]\d{0,4}$/;
const HTTPS_SRC_RE = /^https:\/\/[^\s"'<>]+$/i;

type Attribs = sanitizeHtml.Attributes;

const pick = (attribs: Attribs, test: (name: string, value: string) => boolean): Attribs =>
  Object.fromEntries(Object.entries(attribs).filter(([k, v]) => test(k, v)));

export interface SanitizeOptions {
  /** Apsolutni URL sajta; linkovi na isti host nisu „eksterni". */
  siteUrl?: string;
}

export function sanitizeContentHtml(html: string, { siteUrl }: SanitizeOptions = {}): string {
  return sanitizeHtml(html, {
    allowedTags: [
      "p",
      "br",
      "h1",
      "h2",
      "h3",
      "h4",
      "strong",
      "em",
      "u",
      "s",
      "sup",
      "sub",
      "code",
      "pre",
      "a",
      "span",
      "mark",
      "ul",
      "ol",
      "li",
      "label",
      "input",
      "div",
      "blockquote",
      "hr",
      "table",
      "tbody",
      "thead",
      "tr",
      "th",
      "td",
      "figure",
      "img",
      "figcaption",
      "iframe",
      "aside",
      "dl",
      "dt",
      "dd",
    ],
    allowedAttributes: {
      a: ["href", "rel", "target"],
      h1: ["id", "style"],
      h2: ["id", "style"],
      h3: ["id", "style"],
      h4: ["id", "style"],
      p: ["style", "class", "aria-hidden"],
      span: ["style"],
      mark: ["style"],
      ol: ["start"],
      ul: [{ name: "data-type", multiple: false, values: ["taskList"] }],
      li: [
        { name: "data-type", multiple: false, values: ["taskItem"] },
        { name: "data-checked", multiple: false, values: ["true", "false"] },
      ],
      input: ["type", "checked", "disabled"],
      div: ["class", { name: "data-type", multiple: false, values: ["youtube"] }],
      th: ["colspan", "rowspan"],
      td: ["colspan", "rowspan"],
      figure: ["class", { name: "data-align", multiple: false, values: ["left", "center", "right", "full"] }],
      img: ["src", "alt", "title", "width", "height", "loading", "decoding"],
      iframe: ["src", "title", "loading", "allow", "allowfullscreen", "referrerpolicy"],
      aside: ["class", { name: "data-type", multiple: false, values: ["glossary"] }, "aria-label"],
      dl: ["class"],
      dt: ["class", "lang"],
      dd: ["class"],
      code: ["class"],
    },
    allowedClasses: {
      p: ["glossary-label"],
      div: ["video-embed"],
      figure: ["image-figure", "align-left", "align-center", "align-right", "align-full"],
      aside: ["glossary"],
      dl: ["glossary-body"],
      dt: ["glossary-word"],
      dd: ["glossary-translation", "glossary-note"],
      code: [/^language-[a-z0-9+#-]{1,30}$/],
    },
    allowedStyles: {
      span: { color: [CSS_COLOR_RE] },
      mark: { "background-color": [CSS_COLOR_RE], color: [/^inherit$/] },
      p: { "text-align": [ALIGN_RE] },
      h1: { "text-align": [ALIGN_RE] },
      h2: { "text-align": [ALIGN_RE] },
      h3: { "text-align": [ALIGN_RE] },
      h4: { "text-align": [ALIGN_RE] },
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["https"], iframe: ["https"] },
    allowedSchemesAppliedToAttributes: ["href", "src", "cite"],
    allowProtocolRelative: false,
    allowedIframeHostnames: ["www.youtube-nocookie.com"],
    allowIframeRelativeUrls: false,
    nonTextTags: ["style", "script", "textarea", "option", "noscript", "title", "svg", "math", "template", "object"],
    disallowedTagsMode: "discard",
    transformTags: {
      a: (tagName, attribs): sanitizeHtml.Tag => {
        const href = attribs.href?.trim();
        if (!isAllowedHref(href)) return { tagName: "span", attribs: {} };
        return {
          tagName,
          attribs: isExternalHref(href, siteUrl)
            ? { href, target: "_blank", rel: "noopener noreferrer nofollow" }
            : { href },
        };
      },
      img: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...pick(attribs, (k, v) =>
            k === "src"
              ? HTTPS_SRC_RE.test(v)
              : k === "width" || k === "height"
                ? INT_RE.test(v)
                : k === "alt" || k === "title",
          ),
          alt: attribs.alt ?? "",
          loading: "lazy",
          decoding: "async",
        },
      }),
      iframe: (tagName, attribs): sanitizeHtml.Tag =>
        YOUTUBE_EMBED_RE.test(attribs.src ?? "")
          ? {
              tagName,
              attribs: {
                src: attribs.src!,
                title: attribs.title || "YouTube video",
                loading: "lazy",
                allow: YOUTUBE_IFRAME_ALLOW,
                referrerpolicy: "strict-origin-when-cross-origin",
                allowfullscreen: "",
              },
            }
          : { tagName: "iframe", attribs: {} },
      input: (tagName, attribs) => ({
        tagName,
        attribs: {
          type: "checkbox",
          disabled: "",
          ...("checked" in attribs ? { checked: "" } : {}),
        },
      }),
      ...Object.fromEntries(
        ["h1", "h2", "h3", "h4"].map((tag) => [
          tag,
          (tagName: string, attribs: Attribs) => ({
            tagName,
            attribs: pick(attribs, (k, v) => (k === "id" ? ID_RE.test(v) : k === "style")),
          }),
        ]),
      ),
      ...Object.fromEntries(
        ["td", "th"].map((tag) => [
          tag,
          (tagName: string, attribs: Attribs) => ({
            tagName,
            attribs: pick(attribs, (k, v) => (k === "colspan" || k === "rowspan") && INT_RE.test(v) && v !== "1"),
          }),
        ]),
      ),
      ol: (tagName, attribs) => ({ tagName, attribs: pick(attribs, (k, v) => k === "start" && INT_RE.test(v)) }),
      dt: (tagName, attribs) => ({ tagName, attribs: { ...pick(attribs, (k) => k === "class"), lang: "nb" } }),
    },
    // Iframe i slika bez (važećeg) src-a se potpuno uklanjaju.
    exclusiveFilter: (frame) =>
      (frame.tag === "iframe" && !YOUTUBE_EMBED_RE.test(frame.attribs.src ?? "")) ||
      (frame.tag === "img" && !HTTPS_SRC_RE.test(frame.attribs.src ?? "")),
  });
}

/** Tabele u kontejner sa horizontalnim skrolom (fokusabilan region radi tastature). */
export function wrapTables(html: string, label: string): string {
  const safeLabel = label.replace(/[&<>"]/g, "");
  return html
    .replace(/<table>/g, `<div class="table-wrapper" role="region" tabindex="0" aria-label="${safeLabel}"><table>`)
    .replace(/<\/table>/g, "</table></div>");
}
