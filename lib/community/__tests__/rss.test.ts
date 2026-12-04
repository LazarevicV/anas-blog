import { describe, expect, it } from "vitest";
import { buildRss, cdata, escapeXml, rfc822, stripInvalidXmlChars } from "../rss";

describe("escapeXml", () => {
  it("escapuje specijalne znakove i čuva æ ø å č ć š ž đ", () => {
    expect(escapeXml(`<a href="x">Tom & 'Jerry'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;Tom &amp; &apos;Jerry&apos;&lt;/a&gt;",
    );
    expect(escapeXml("Ærlig på norsk, đak šaljе")).toBe("Ærlig på norsk, đak šaljе");
  });
  it("uklanja nedozvoljene XML znakove", () => {
    expect(stripInvalidXmlChars("a\u0000b\u0008c\u000Bd")).toBe("abcd");
  });
});

describe("cdata", () => {
  it("bezbedno razbija ]]> u sadržaju", () => {
    const out = cdata("pre ]]> posle");
    expect(out).toBe("<![CDATA[pre ]]]]><![CDATA[> posle]]>");
    // posle uklanjanja CDATA omotača mora da se vrati originalni tekst
    const restored = out
      .replace(/^<!\[CDATA\[/, "")
      .replace(/\]\]>$/, "")
      .replace(/\]\]><!\[CDATA\[/g, "");
    expect(restored).toBe("pre ]]> posle");
  });
});

describe("rfc822", () => {
  it("formatira datum u RFC-822", () => {
    expect(rfc822(new Date("2026-12-04T14:30:00Z"))).toBe("Fri, 04 Dec 2026 14:30:00 GMT");
  });
});

describe("buildRss", () => {
  const xml = buildRss(
    {
      title: "Blog & Ko",
      description: "Opis <b>",
      siteUrl: "https://ex.rs/",
      feedUrl: "https://ex.rs/feed.xml",
      language: "sr-Latn",
      lastBuildDate: new Date("2026-12-04T14:30:00Z"),
    },
    [
      {
        title: "Å på ]]> <script>",
        slug: "a-b",
        excerpt: "Kratko & jasno",
        contentHtml: "<p>Æ ]]> kraj</p>",
        publishedAt: new Date("2026-12-01T08:00:00Z"),
        category: { name: "Jezik & kultura" },
      },
    ],
    (s) => `https://ex.rs/blog/${s}`,
  );

  it("ima UTF-8 deklaraciju, atom self link i content:encoded", () => {
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<atom:link href="https://ex.rs/feed.xml" rel="self" type="application/rss+xml" />');
    expect(xml).toContain("<content:encoded><![CDATA[<p>Æ ]]]]><![CDATA[> kraj</p>]]></content:encoded>");
  });

  it("escapuje naslov, opis i kategoriju i ima apsolutne linkove", () => {
    expect(xml).toContain("<title>Blog &amp; Ko</title>");
    expect(xml).toContain("<title>Å på ]]&gt; &lt;script&gt;</title>");
    expect(xml).toContain("<category>Jezik &amp; kultura</category>");
    expect(xml).toContain("<link>https://ex.rs/blog/a-b</link>");
    expect(xml).toContain('<guid isPermaLink="true">https://ex.rs/blog/a-b</guid>');
    expect(xml).toContain("<pubDate>Tue, 01 Dec 2026 08:00:00 GMT</pubDate>");
  });
});
