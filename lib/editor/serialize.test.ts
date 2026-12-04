import type { JSONContent } from "@tiptap/core";
import { describe, expect, it } from "vitest";
import { renderPostContent } from "@/lib/editor/serialize";
import { countCharacters, countWords, computeStats } from "@/lib/editor/stats";
import { normalizeYoutubeSrc, parseYoutubeUrl } from "@/lib/editor/youtube";
import { normalizeLinkInput } from "@/lib/editor/links";
import type { TiptapDoc } from "@/lib/types/editor";

const t = (text: string, marks?: JSONContent["marks"]): JSONContent => ({
  type: "text",
  text,
  ...(marks ? { marks } : {}),
});
const p = (...content: JSONContent[]): JSONContent => ({ type: "paragraph", content });
const h = (level: number, text: string): JSONContent => ({ type: "heading", attrs: { level }, content: [t(text)] });
const doc = (...content: JSONContent[]): TiptapDoc => ({ type: "doc", content });

describe("naslovi i TOC", () => {
  it("daje jedinstvene slug id-jeve (duplikati, æøå, čćšžđ) usklađene sa TOC-om", () => {
    const r = renderPostContent(
      doc(
        h(1, "Naslov teksta"),
        h(2, "Ærlig talt: på norsk"),
        h(3, "Ærlig talt: på norsk"),
        h(2, "Đurđevdan i Čačak, šećer i žir"),
        h(4, "Øl og brød"),
        h(2, "Ærlig talt: på norsk"),
        h(2, "Aerlig talt pa norsk 2"),
        h(2, "!!!"),
      ),
    );
    expect(r.toc).toEqual([
      { id: "aerlig-talt-pa-norsk", text: "Ærlig talt: på norsk", level: 2 },
      { id: "aerlig-talt-pa-norsk-2", text: "Ærlig talt: på norsk", level: 3 },
      { id: "djurdjevdan-i-cacak-secer-i-zir", text: "Đurđevdan i Čačak, šećer i žir", level: 2 },
      { id: "ol-og-brod", text: "Øl og brød", level: 4 },
      { id: "aerlig-talt-pa-norsk-3", text: "Ærlig talt: på norsk", level: 2 },
      { id: "aerlig-talt-pa-norsk-2-2", text: "Aerlig talt pa norsk 2", level: 2 },
      { id: "sekcija", text: "!!!", level: 2 },
    ]);
    expect(r.html).toContain('<h1 id="naslov-teksta">Naslov teksta</h1>');
    for (const item of r.toc) expect(r.html).toContain(`<h${item.level} id="${item.id}">`);
    // svi id-jevi su jedinstveni
    const ids = [...r.html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("ignoriše id iz JSON-a i nevažeće nivoe svodi na H2", () => {
    const r = renderPostContent(
      doc({ type: "heading", attrs: { level: 6, id: 'x" onclick="y' }, content: [t("Hei")] }),
    );
    expect(r.html).toBe('<h2 id="hei">Hei</h2>');
  });

  it("naslov sa markovima i prelomom daje čist tekst u TOC-u", () => {
    const r = renderPostContent(
      doc({
        type: "heading",
        attrs: { level: 2 },
        content: [t("Hva ", [{ type: "bold" }]), t("er", [{ type: "italic" }]), { type: "hardBreak" }, t("koselig?")],
      }),
    );
    expect(r.toc).toEqual([{ id: "hva-er-koselig", text: "Hva er koselig?", level: 2 }]);
  });
});

describe("brojanje reči i vreme čitanja", () => {
  it("broji reči sa æøå i čćšžđ kao jedne reči; crtice i znaci se ne broje", () => {
    expect(countWords("Jeg går på skolen — i Čačku, šta ćeš?")).toBe(8);
    expect(countWords("  ")).toBe(0);
    expect(countWords("e-post er 100 % greit")).toBe(4);
  });

  it("broji karaktere po code point-u i normalizuje NFC (å = a + kružić)", () => {
    expect(countCharacters("ærlig")).toBe(5);
    expect(countCharacters("år")).toBe(2);
    expect(countCharacters("a\nb")).toBe(2);
  });

  it("wordCount, text i readingTimeMin (200 reči/min, minimum 1)", () => {
    const short = renderPostContent(doc(p(t("Hei på deg")), h(2, "Øl")));
    expect(short.wordCount).toBe(4);
    expect(short.text).toBe("Hei på deg\nØl");
    expect(short.readingTimeMin).toBe(1);

    const long = renderPostContent(doc(p(t(Array.from({ length: 1000 }, () => "ord").join(" ")))));
    expect(long.wordCount).toBe(1000);
    expect(long.readingTimeMin).toBe(5);

    expect(renderPostContent(doc()).readingTimeMin).toBe(1);
  });

  it("editor i serializer broje isto", () => {
    const d = doc(
      p(t("Jeg heter "), t("Åse", [{ type: "bold" }])),
      { type: "glossary", attrs: { word: "koselig", translation: "prijatno, ušuškano", note: "pridev" } },
      { type: "bulletList", content: [{ type: "listItem", content: [p(t("én"))] }] },
    );
    const r = renderPostContent(d);
    const s = computeStats(d);
    expect(r.wordCount).toBe(s.words);
    expect(r.text).toBe(s.text);
    expect(s.words).toBe(8);
  });
});

describe("posebni čvorovi", () => {
  it("glossary: aside sa norveškom rečju u lang=nb", () => {
    const r = renderPostContent(
      doc({ type: "glossary", attrs: { word: "Ærlig", translation: "iskren", note: "<b>pridev</b>" } }),
    );
    expect(r.html).toContain('<aside class="glossary" data-type="glossary" aria-label="Rečnik: Ærlig">');
    expect(r.html).toContain('<dt class="glossary-word" lang="nb">Ærlig</dt>');
    expect(r.html).toContain('<dd class="glossary-translation">iskren</dd>');
    expect(r.html).toContain('<dd class="glossary-note">&lt;b&gt;pridev&lt;/b&gt;</dd>');
  });

  it("glossary bez reči se izostavlja", () => {
    expect(renderPostContent(doc({ type: "glossary", attrs: { word: " ", translation: "x" } })).html).toBe("");
  });

  it("youtube: svi oblici URL-a daju samo youtube-nocookie embed", () => {
    const urls = [
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://youtube.com/watch?v=dQw4w9WgXcQ&list=x",
      "https://m.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://youtu.be/dQw4w9WgXcQ",
      "youtu.be/dQw4w9WgXcQ",
      "https://www.youtube.com/shorts/dQw4w9WgXcQ",
      "https://www.youtube.com/embed/dQw4w9WgXcQ",
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    ];
    for (const src of urls) {
      const r = renderPostContent(doc({ type: "youtube", attrs: { src } }));
      expect(r.html, src).toBe(
        '<div class="video-embed" data-type="youtube"><iframe src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ" title="YouTube video" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>',
      );
    }
  });

  it("youtube: početno vreme i nevažeći URL-ovi", () => {
    expect(normalizeYoutubeSrc("https://youtu.be/dQw4w9WgXcQ?t=1m30s")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?start=90",
    );
    expect(normalizeYoutubeSrc("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?start=42",
    );
    for (const bad of [
      "https://evil.example/watch?v=dQw4w9WgXcQ",
      "https://www.youtube.com/watch?v=short",
      "https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ",
      "javascript:alert(1)",
      "",
    ]) {
      expect(parseYoutubeUrl(bad), bad).toBeNull();
      expect(renderPostContent(doc({ type: "youtube", attrs: { src: bad } })).html).toBe("");
    }
  });

  it("slika: figure sa width/height/lazy i potpisom; ne-https src se izbacuje", () => {
    const r = renderPostContent(
      doc(
        {
          type: "image",
          attrs: {
            src: "https://utfs.io/f/a.jpg",
            alt: "Fjord",
            width: 640,
            height: 427,
            align: "left",
            caption: "Geiranger",
          },
        },
        { type: "image", attrs: { src: "data:image/png;base64,AAAA", alt: "x" } },
        { type: "image", attrs: { src: "blob:http://localhost/123", alt: "x" } },
      ),
    );
    expect(r.html).toBe(
      '<figure class="image-figure align-left" data-align="left"><img src="https://utfs.io/f/a.jpg" alt="Fjord" width="640" height="427" loading="lazy" decoding="async" /><figcaption>Geiranger</figcaption></figure>',
    );
    expect(r.text).toBe("Geiranger");
  });

  it("tabela je u kontejneru za horizontalni skrol, spojene ćelije zadržavaju colspan", () => {
    const cell = (type: string, text: string, attrs = {}) => ({ type, attrs, content: [p(t(text))] });
    const r = renderPostContent(
      doc({
        type: "table",
        content: [
          { type: "tableRow", content: [cell("tableHeader", "Norsk"), cell("tableHeader", "Srpski")] },
          { type: "tableRow", content: [cell("tableCell", "hei og hå", { colspan: 2 })] },
        ],
      }),
    );
    expect(r.html).toBe(
      '<div class="table-wrapper" role="region" tabindex="0" aria-label="Tabela"><table><tbody><tr><th><p>Norsk</p></th><th><p>Srpski</p></th></tr><tr><td colspan="2"><p>hei og hå</p></td></tr></tbody></table></div>',
    );
  });

  it("checklista: disabled checkbox-ovi", () => {
    const r = renderPostContent(
      doc({
        type: "taskList",
        content: [
          { type: "taskItem", attrs: { checked: true }, content: [p(t("Lese"))] },
          { type: "taskItem", attrs: { checked: false }, content: [p(t("Skrive"))] },
        ],
      }),
    );
    expect(r.html).toContain('<input type="checkbox" disabled checked />');
    expect(r.html).toContain('<input type="checkbox" disabled />');
    expect(r.html).not.toMatch(/<input type="checkbox" \/>/);
  });

  it("markovi: boje iz palete, highlight, poravnanje, sup/sub", () => {
    const r = renderPostContent(
      doc({
        type: "paragraph",
        attrs: { textAlign: "justify" },
        content: [
          t("a", [{ type: "textStyle", attrs: { color: "var(--tc-red, #b42318)" } }]),
          t("b", [{ type: "highlight", attrs: { color: "var(--hl-yellow, #fcefa1)" } }]),
          t("c", [{ type: "textStyle", attrs: { color: "red;position:fixed" } }]),
          t("2", [{ type: "superscript" }]),
          t("x", [{ type: "subscript" }]),
          t("u", [{ type: "underline" }, { type: "strike" }]),
        ],
      }),
    );
    expect(r.html).toBe(
      '<p style="text-align:justify"><span style="color:var(--tc-red, #b42318)">a</span><mark style="background-color:var(--hl-yellow, #fcefa1);color:inherit">b</mark>c<sup>2</sup><sub>x</sub><s><u>u</u></s></p>',
    );
  });
});

describe("XSS kroz Tiptap JSON", () => {
  it("javascript:/data: link u marku se uklanja, tekst ostaje", () => {
    for (const href of ["javascript:alert(1)", "data:text/html,<script>alert(1)</script>", " JAVASCRIPT:x"]) {
      const r = renderPostContent(doc(p(t("klik", [{ type: "link", attrs: { href } }]))));
      expect(r.html, href).toBe("<p>klik</p>");
    }
  });

  it("tekst sa HTML-om je escapovan", () => {
    const r = renderPostContent(doc(p(t('<img src=x onerror="alert(1)"><script>alert(1)</script>'))));
    expect(r.html).not.toContain("<img");
    expect(r.html).not.toContain("<script");
    expect(r.html).toContain("&lt;script&gt;");
  });

  it("nepoznati čvorovi i markovi se izbacuju", () => {
    const r = renderPostContent(
      doc(
        { type: "iframe", attrs: { src: "https://evil.example" } } as JSONContent,
        p(t("ok", [{ type: "script" } as never])),
      ),
    );
    expect(r.html).toBe("<p>ok</p>");
  });

  it("alt i potpis slike sa navodnicima ne izlaze iz atributa", () => {
    const r = renderPostContent(
      doc({
        type: "image",
        attrs: { src: "https://utfs.io/f/a.jpg", alt: '" onerror="alert(1)', caption: "<b>x</b>" },
      }),
    );
    expect(r.html).toContain('alt="&quot; onerror=&quot;alert(1)"');
    expect(r.html).toContain("<figcaption>&lt;b&gt;x&lt;/b&gt;</figcaption>");
  });

  it("slika sa javascript: src-om se izostavlja", () => {
    expect(renderPostContent(doc({ type: "image", attrs: { src: "javascript:alert(1)", alt: "" } })).html).toBe("");
  });
});

describe("normalizeLinkInput", () => {
  it("dopunjuje protokol i odbija nedozvoljene šeme", () => {
    expect(normalizeLinkInput("nrk.no")).toBe("https://nrk.no");
    expect(normalizeLinkInput("ana@example.com")).toBe("mailto:ana@example.com");
    expect(normalizeLinkInput("https://snl.no/ærlig")).toBe("https://snl.no/ærlig");
    expect(normalizeLinkInput("javascript:alert(1)")).toBeNull();
    expect(normalizeLinkInput("ftp://x.no")).toBeNull();
    expect(normalizeLinkInput("hei")).toBeNull();
  });
});
