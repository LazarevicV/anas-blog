/**
 * Cache tagovi za "use cache" funkcije iz lib/data.
 * Posle mutacije:
 *   - u server akciji:   updateTag(CACHE_TAGS.posts)              (odmah sveže, read-your-own-writes)
 *   - u route handleru:  revalidateTag(CACHE_TAGS.posts, "max")
 * ZAJEDNIČKI FAJL (Faza 1).
 */
export const CACHE_TAGS = {
  /** Sve liste tekstova, pojedinačni tekstovi, sitemap, RSS, povezani tekstovi. */
  posts: "posts",
  post: (slug: string) => `post:${slug}`,
  categories: "categories",
  tags: "tags",
  words: "words",
  ordle: "ordle",
  comments: (postId: string) => `comments:${postId}`,
} as const;
