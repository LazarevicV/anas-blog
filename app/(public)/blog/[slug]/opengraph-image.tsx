import { ImageResponse } from "next/og";
import { getPostBySlug } from "@/lib/data";
import { communityText } from "@/lib/i18n/sr/community";
import { OgCard } from "@/lib/og/card";
import { loadOgFonts } from "@/lib/og/fonts";
import { OG_SIZE } from "@/lib/og/theme";
import { siteConfig } from "@/lib/site-config";

export const alt = communityText.seo.ogPostAlt;
export const size = OG_SIZE;
export const contentType = "image/png";

/**
 * OG slika teksta. Koristi getPostBySlug (isti filter kao javne strane): zakazan, nacrt ili nepostojeći
 * tekst nikad ne dobija sliku (404), pa naslov ne curi pre objave.
 */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return new Response(null, { status: 404 });

  const fonts = await loadOgFonts();
  return new ImageResponse(<OgCard title={post.title} eyebrow={post.category?.name} siteName={siteConfig.name} />, {
    ...size,
    fonts,
  });
}
