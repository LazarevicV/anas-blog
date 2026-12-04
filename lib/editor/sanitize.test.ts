import { describe, expect, it } from "vitest";
import { sanitizeContentHtml } from "@/lib/editor/sanitize";

const clean = (html: string) => sanitizeContentHtml(html, { siteUrl: "https://blog.example.com" });

describe("sanitizeContentHtml: XSS", () => {
  it("uklanja <script> zajedno sa sadržajem", () => {
    const out = clean("<p>ok</p><script>alert(1)</script><p>dalje</p>");
    expect(out).toBe("<p>ok</p><p>dalje</p>");
  });

  it("uklanja event handlere (onerror, onclick, onload)", () => {
    const out = clean(
      '<img src="https://x.no/a.png" onerror="alert(1)" alt="a"><p onclick="alert(1)">t</p><a href="https://x.no" onmouseover="x()">l</a>',
    );
    expect(out).not.toMatch(/on(error|click|mouseover|load)/i);
    expect(out).toContain('<img src="https://x.no/a.png" alt="a" loading="lazy" decoding="async" />');
  });

  it("odbacuje javascript:, data: i vbscript: linkove (i maskirane varijante)", () => {
    for (const href of [
      "javascript:alert(1)",
      "JaVaScRiPt:alert(1)",
      " javascript:alert(1)",
      "java&#x09;script:alert(1)",
      "data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==",
      "vbscript:msgbox(1)",
      "//evil.example/x",
      "/relativna",
    ]) {
      const out = clean(`<p><a href="${href}">klik</a></p>`);
      expect(out, href).toBe("<p><span>klik</span></p>");
    }
  });

  it("slike: samo https src; data:, http: i javascript: se uklanjaju", () => {
    expect(clean('<img src="data:image/png;base64,AAAA" alt="x">')).toBe("");
    expect(clean('<img src="http://x.no/a.png" alt="x">')).toBe("");
    expect(clean('<img src="javascript:alert(1)" alt="x">')).toBe("");
    expect(clean('<img src="https://x.no/a.png">')).toContain('alt=""');
  });

  it("iframe samo sa youtube-nocookie.com/embed/<id>", () => {
    const ok = clean(
      '<div class="video-embed" data-type="youtube"><iframe src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ" onload="x()"></iframe></div>',
    );
    expect(ok).toContain('src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"');
    expect(ok).toContain('loading="lazy"');
    expect(ok).toContain("allowfullscreen");
    expect(ok).toContain('title="YouTube video"');
    expect(ok).not.toContain("onload");

    for (const src of [
      "https://evil.example/embed/dQw4w9WgXcQ",
      "https://www.youtube.com/embed/dQw4w9WgXcQ",
      "https://www.youtube-nocookie.com.evil.example/embed/dQw4w9WgXcQ",
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ/../../x",
      "javascript:alert(1)",
      "//www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    ]) {
      expect(clean(`<iframe src="${src}"></iframe>`), src).toBe("");
    }
    expect(clean('<iframe srcdoc="<script>alert(1)</script>"></iframe>')).toBe("");
  });

  it("style: samo color / background-color / text-align sa ispravnim vrednostima", () => {
    expect(clean('<p style="text-align:center;position:fixed;top:0">t</p>')).toBe('<p style="text-align:center">t</p>');
    expect(clean('<span style="color:#b42318">t</span>')).toBe('<span style="color:#b42318">t</span>');
    expect(clean('<span style="color:var(--tc-red, #b42318)">t</span>')).toBe(
      '<span style="color:var(--tc-red, #b42318)">t</span>',
    );
    for (const style of [
      "color:expression(alert(1))",
      "color:red;background:url(javascript:alert(1))",
      "color:url(https://evil.example/x)",
      "color:var(--x);behavior:url(x.htc)",
      "background-image:url(https://evil.example)",
    ]) {
      expect(clean(`<span style="${style}">t</span>`), style).toBe("<span>t</span>");
    }
    expect(clean('<p style="text-align:left;}*{x:y">t</p>')).not.toContain("x:y");
    expect(clean('<span style="color:#fff}body{display:none">t</span>')).not.toMatch(/display|[{}]/);
  });

  it("SVG i MathML se uklanjaju zajedno sa sadržajem", () => {
    expect(clean('<svg onload="alert(1)"><script>alert(1)</script><a href="javascript:x">a</a></svg><p>ok</p>')).toBe(
      "<p>ok</p>",
    );
    expect(clean('<math><mtext><img src="x" onerror="alert(1)"></mtext></math>')).toBe("");
  });

  it("uklanja nepoznate tagove i atribute (form, object, embed, style, base, meta)", () => {
    const out = clean(
      '<form action="https://x"><input type="text" name="q"></form><object data="x"></object><embed src="x"><style>*{}</style><base href="https://evil"><meta http-equiv="refresh">',
    );
    expect(out).not.toMatch(/<(form|object|embed|style|base|meta)/);
  });

  it("checkbox u checklisti je uvek disabled", () => {
    const out = clean(
      '<ul data-type="taskList"><li data-type="taskItem" data-checked="true"><label><input type="checkbox" checked onclick="x()"></label><div><p>a</p></div></li></ul>',
    );
    expect(out).toContain('<input type="checkbox" disabled checked />');
    expect(clean('<input type="text" value="x">')).toBe('<input type="checkbox" disabled />');
  });

  it("klase samo sa allowliste", () => {
    expect(clean('<div class="video-embed evil">x</div>')).toBe('<div class="video-embed">x</div>');
    expect(clean('<p class="glossary-label hidden">x</p>')).toBe('<p class="glossary-label">x</p>');
    expect(clean('<code class="language-ts x">a</code>')).toBe('<code class="language-ts">a</code>');
  });

  it("id na naslovima samo kao slug", () => {
    expect(clean('<h2 id="uvod">a</h2>')).toBe('<h2 id="uvod">a</h2>');
    expect(clean('<h2 id="x&quot; onclick=&quot;y">a</h2>')).toBe("<h2>a</h2>");
  });

  it("eksterni linkovi dobijaju target i rel, interni i mailto ne", () => {
    expect(clean('<a href="https://nrk.no">n</a>')).toBe(
      '<a href="https://nrk.no" target="_blank" rel="noopener noreferrer nofollow">n</a>',
    );
    expect(clean('<a href="https://blog.example.com/blog/x" target="_self">i</a>')).toBe(
      '<a href="https://blog.example.com/blog/x">i</a>',
    );
    expect(clean('<a href="mailto:ana@example.com">m</a>')).toBe('<a href="mailto:ana@example.com">m</a>');
  });
});
