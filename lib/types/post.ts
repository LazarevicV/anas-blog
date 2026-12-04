import type { TocItem } from "./editor";

export type PostStatus = "DRAFT" | "PUBLISHED" | "SCHEDULED" | "ARCHIVED";
export type Locale = "sr" | "en";

export interface CoverImage {
  url: string;
  alt: string;
  width: number;
  height: number;
  blurDataUrl: string | null;
}

export interface CategoryRef {
  id: string;
  name: string;
  slug: string;
}

export interface TagRef {
  id: string;
  name: string;
  slug: string;
}

/** Podaci za karticu teksta u listama. */
export interface PostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: Date;
  readingTimeMin: number;
  featured: boolean;
  coverImage: CoverImage | null;
  category: CategoryRef | null;
  tags: TagRef[];
}

/** Pun tekst za stranu teksta. */
export interface PostDetail extends PostSummary {
  contentHtml: string;
  toc: TocItem[];
  wordCount: number;
  updatedAt: Date;
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  noIndex: boolean;
  author: { name: string | null };
}

/** Minimalni podaci za sitemap/RSS/OG. */
export interface PostFeedItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  publishedAt: Date;
  updatedAt: Date;
  category: CategoryRef | null;
  coverImage: CoverImage | null;
}

export interface PostListParams {
  page?: number;
  pageSize?: number;
  category?: string; // slug
  tag?: string; // slug
  q?: string;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface CategoryWithCount extends CategoryRef {
  description: string | null;
  postCount: number;
}

export interface TagWithCount extends TagRef {
  postCount: number;
}
