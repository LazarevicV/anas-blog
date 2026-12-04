/** Putanje javnih strana koje sitemap navodi (jedno mesto, usklađeno sa javnim delom sajta). */
export const STATIC_SITEMAP_PATHS = ["/", "/blog", "/rec-dana", "/ordle", "/o-meni", "/kontakt", "/privatnost"] as const;

export const postPath = (slug: string) => `/blog/${slug}`;
export const categoryPath = (slug: string) => `/kategorije/${slug}`;
export const tagPath = (slug: string) => `/tagovi/${slug}`;
