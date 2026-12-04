import { cacheLife, cacheTag } from "next/cache";
import { buildRss } from "@/lib/community/rss";
import { postPath } from "@/lib/community/seo-routes";
import { CACHE_TAGS, listPublishedPostsForFeed } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import { absoluteUrl } from "@/lib/utils";

/** Sa Cache Components GET handler ne sme da čita nekeširane podatke: XML se gradi u keširanoj funkciji. */
async function getFeedXml(): Promise<string> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.posts);

  const posts = await listPublishedPostsForFeed(20);
  const lastBuildDate = posts.reduce((d, p) => (p.updatedAt > d ? p.updatedAt : d), new Date(0));
  return buildRss(
    {
      title: siteConfig.name,
      description: siteConfig.description,
      siteUrl: absoluteUrl("/"),
      feedUrl: absoluteUrl("/feed.xml"),
      language: siteConfig.locale,
      lastBuildDate,
    },
    posts,
    (slug) => absoluteUrl(postPath(slug)),
  );
}

export async function GET() {
  return new Response(await getFeedXml(), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
