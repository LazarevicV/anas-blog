/** RSS 2.0 pomoćne funkcije (bez server-only, pa se testiraju). */

/** Uklanja znakove koji nisu dozvoljeni u XML 1.0. */
export function stripInvalidXmlChars(input: string): string {
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, "");
}

export function escapeXml(input: string): string {
  return stripInvalidXmlChars(input)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** CDATA sa bezbednim razbijanjem sekvence "]]>" u sadržaju. */
export function cdata(input: string): string {
  return `<![CDATA[${stripInvalidXmlChars(input).replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
}

/** RFC-822 datum (UTC), npr. "Fri, 04 Dec 2026 14:30:00 GMT". */
export function rfc822(date: Date): string {
  return date.toUTCString();
}

export interface FeedPost {
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  publishedAt: Date;
  category: { name: string } | null;
}

export interface FeedChannel {
  title: string;
  description: string;
  siteUrl: string;
  feedUrl: string;
  language: string;
  lastBuildDate: Date;
}

export function buildRss(channel: FeedChannel, posts: FeedPost[], postUrl: (slug: string) => string): string {
  const items = posts
    .map((p) => {
      const url = postUrl(p.slug);
      return `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${rfc822(p.publishedAt)}</pubDate>${p.category ? `\n      <category>${escapeXml(p.category.name)}</category>` : ""}
      <description>${escapeXml(p.excerpt)}</description>
      <content:encoded>${cdata(p.contentHtml)}</content:encoded>
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(channel.title)}</title>
    <link>${escapeXml(channel.siteUrl)}</link>
    <description>${escapeXml(channel.description)}</description>
    <language>${escapeXml(channel.language)}</language>
    <lastBuildDate>${rfc822(channel.lastBuildDate)}</lastBuildDate>
    <atom:link href="${escapeXml(channel.feedUrl)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
}
