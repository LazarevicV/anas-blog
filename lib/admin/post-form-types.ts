import type { PostStatus, TagRef, TiptapDoc } from "@/lib/types";

export interface CoverValue {
  id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
  blurDataUrl: string | null;
}

export interface PostFormValues {
  title: string;
  slug: string;
  excerpt: string;
  cover: CoverValue | null;
  categoryId: string | null;
  tags: TagRef[];
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  noIndex: boolean;
  featured: boolean;
  status: PostStatus;
  /** "YYYY-MM-DDTHH:mm" (Europe/Belgrade) za zakazivanje. */
  scheduledAt: string;
}

export interface PostFormInitial {
  id: string | null;
  dbStatus: PostStatus;
  publishedAt: string | null;
  /** Slug sme automatski da prati naslov (tekst nikad nije objavljen). */
  autoSlug: boolean;
  values: PostFormValues;
  content: TiptapDoc | null;
  updatedAt: string | null;
  /** Postoji AUTOSAVE revizija novija od javne verzije (učitana je u formu). */
  pendingRevisionAt: string | null;
}

export interface CategoryOption {
  id: string;
  name: string;
}
