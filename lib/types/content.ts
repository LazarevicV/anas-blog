export interface WordOfTheDayItem {
  id: string;
  word: string;
  pronunciation: string;
  partOfSpeech: string | null;
  gender: string | null;
  translation: string;
  exampleNo: string;
  exampleSr: string;
  note: string | null;
  audioUrl: string | null;
  /** "YYYY-MM-DD" (beogradski dan) ili null ako je reč u rotaciji. */
  featuredOn: string | null;
}

/** Admin prikaz jedne Ordle zagonetke (sadrži i samu reč). */
export interface OrdleAdminItem {
  id: string;
  word: string;
  pronunciation: string | null;
  partOfSpeech: string | null;
  gender: string | null;
  translation: string;
  hint: string | null;
  exampleNo: string | null;
  exampleSr: string | null;
  note: string | null;
  audioUrl: string | null;
  /** "YYYY-MM-DD" (beogradski dan) ili null ako je u rotaciji. */
  featuredOn: string | null;
}

/** Javni metapodaci današnjeg Ordle-a (BEZ tajne reči!). */
export interface PublicOrdlePuzzle {
  id: string;
  /** Beogradski kalendarski dan ("YYYY-MM-DD") za koji važi ova zagonetka. */
  dateKey: string;
  /** Redni broj današnjeg izdanja (za deljenje rezultata). */
  editionNumber: number;
  wordLength: number;
  maxAttempts: number;
  hasCustomHint: boolean;
  hasGrammarHint: boolean;
}

/** Pomoć tokom igre (nikad ne sadrži samu norvešku reč). */
export interface OrdleHintPayload {
  hint: string | null;
  partOfSpeech: string | null;
  gender: string | null;
  translation: string | null;
}

/** Otkrivanje reči po završetku igre (pobeda ili potrošeni pokušaji). */
export interface OrdleReveal {
  word: string;
  pronunciation: string | null;
  partOfSpeech: string | null;
  gender: string | null;
  translation: string;
  exampleNo: string | null;
  exampleSr: string | null;
  note: string | null;
  audioUrl: string | null;
}

export type CommentStatus = "PENDING" | "APPROVED" | "REJECTED" | "SPAM";

/** Javno prikazan komentar (bez email-a i ipHash-a). */
export interface PublicComment {
  id: string;
  authorName: string;
  body: string;
  isAuthor: boolean;
  createdAt: Date;
  replies: PublicComment[];
}

export interface DashboardStats {
  posts: { total: number; published: number; drafts: number; scheduled: number; archived: number };
  comments: { pending: number; approved: number };
  subscribers: { active: number; pending: number };
  messages: { unread: number };
  totalViews: number;
  topPosts: { id: string; title: string; slug: string; viewCount: number }[];
}

/** Rezultat brze pretrage (Cmd+K): tekst. */
export interface SearchPostHit {
  slug: string;
  title: string;
  excerpt: string;
  category: string | null;
  /** ISO datum objave. */
  publishedAt: string;
}

/** Rezultat brze pretrage (Cmd+K): reč iz Reči dana (samo današnja i ranije prikazane). */
export interface SearchWordHit {
  id: string;
  word: string;
  translation: string;
  pronunciation: string | null;
  partOfSpeech: string | null;
  gender: string | null;
  isToday: boolean;
}

export interface SiteSearchResults {
  posts: SearchPostHit[];
  words: SearchWordHit[];
}
