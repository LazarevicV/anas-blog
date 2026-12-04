import { ImageResponse } from "next/og";
import { communityText } from "@/lib/i18n/sr/community";
import { loadOgFonts } from "@/lib/og/fonts";
import { OgCard } from "@/lib/og/card";
import { OG_SIZE } from "@/lib/og/theme";
import { siteConfig } from "@/lib/site-config";

export const alt = communityText.seo.ogDefaultAlt;
export const size = OG_SIZE;
export const contentType = "image/png";

/** Podrazumevana OG slika sajta. */
export default async function Image() {
  const fonts = await loadOgFonts();
  return new ImageResponse(
    <OgCard
      title={siteConfig.name}
      subtitle={siteConfig.tagline}
      siteName={siteConfig.name}
      footerLabel={siteConfig.url.replace(/^https?:\/\//, "")}
    />,
    { ...size, fonts },
  );
}
