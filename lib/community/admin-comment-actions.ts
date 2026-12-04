"use server";

import { refresh, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { CACHE_TAGS } from "@/lib/data/cache-tags";
import { siteConfig } from "@/lib/site-config";
import type { ActionResult } from "@/lib/types";
import { fail, failValidation } from "./action-helpers";
import { idsSchema, moderateSchema, replySchema } from "./validation";

async function invalidatePosts(postIds: Iterable<string>) {
  for (const id of new Set(postIds)) updateTag(CACHE_TAGS.comments(id));
  refresh();
}

/** Odobri / odbij / spam / vrati na čekanje, za jedan ili više komentara. */
export async function moderateComments(input: {
  ids: string[];
  status: string;
}): Promise<ActionResult<{ count: number }>> {
  await requireAdmin();
  const parsed = moderateSchema.safeParse(input);
  if (!parsed.success) return failValidation(parsed.error);
  const { ids, status } = parsed.data;

  const rows = await db.comment.findMany({ where: { id: { in: ids } }, select: { postId: true } });
  const res = await db.comment.updateMany({
    where: { id: { in: ids } },
    data: { status, moderatedAt: new Date() },
  });
  await invalidatePosts(rows.map((r) => r.postId));
  return { ok: true, data: { count: res.count } };
}

/** Trajno briše komentare (i njihove odgovore, kaskadno). */
export async function deleteComments(input: { ids: string[] }): Promise<ActionResult<{ count: number }>> {
  await requireAdmin();
  const parsed = idsSchema.safeParse(input.ids);
  if (!parsed.success) return failValidation(parsed.error);

  const rows = await db.comment.findMany({ where: { id: { in: parsed.data } }, select: { postId: true } });
  const res = await db.comment.deleteMany({ where: { id: { in: parsed.data } } });
  await invalidatePosts(rows.map((r) => r.postId));
  return { ok: true, data: { count: res.count } };
}

/**
 * Odgovor kao autorka: odmah APPROVED, isAuthor, parentId (jedan nivo).
 * Roditeljski komentar se pri tome odobrava, jer se odgovori prikazuju samo ispod odobrenih komentara.
 */
export async function replyToComment(input: { parentId: string; body: string }): Promise<ActionResult> {
  const session = await requireAdmin();
  const parsed = replySchema.safeParse(input);
  if (!parsed.success) return failValidation(parsed.error);

  const target = await db.comment.findUnique({
    where: { id: parsed.data.parentId },
    select: { id: true, postId: true, parentId: true, status: true },
  });
  if (!target) return fail("Komentar više ne postoji.");

  // Jedan nivo: odgovor na odgovor ide ispod istog glavnog komentara.
  const rootId = target.parentId ?? target.id;
  const now = new Date();
  await db.$transaction([
    db.comment.create({
      data: {
        postId: target.postId,
        parentId: rootId,
        authorName: session.name?.trim() || siteConfig.author.name,
        authorEmail: session.email,
        body: parsed.data.body,
        status: "APPROVED",
        isAuthor: true,
        moderatedAt: now,
      },
    }),
    db.comment.updateMany({
      where: { id: rootId, status: { not: "APPROVED" } },
      data: { status: "APPROVED", moderatedAt: now },
    }),
  ]);
  await invalidatePosts([target.postId]);
  return { ok: true, data: undefined };
}
