import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import type { PublicComment } from "@/lib/types";
import { CACHE_TAGS } from "./cache-tags";

/** Odobreni komentari teksta, sa odobrenim odgovorima (jedan nivo). Bez email-a i ipHash-a. */
export async function getApprovedComments(postId: string): Promise<PublicComment[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.comments(postId));

  const select = { id: true, authorName: true, body: true, isAuthor: true, createdAt: true } as const;
  const rows = await db.comment.findMany({
    where: { postId, status: "APPROVED", parentId: null },
    orderBy: { createdAt: "asc" },
    select: {
      ...select,
      replies: { where: { status: "APPROVED" }, orderBy: { createdAt: "asc" }, select },
    },
  });
  return rows.map((c) => ({ ...c, replies: c.replies.map((r) => ({ ...r, replies: [] })) }));
}

export async function countApprovedComments(postId: string): Promise<number> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.comments(postId));
  return db.comment.count({ where: { postId, status: "APPROVED" } });
}
