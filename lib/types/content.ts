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
