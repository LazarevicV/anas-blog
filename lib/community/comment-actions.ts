"use server";

import { db } from "@/lib/db";
import { publishedPostWhere } from "@/lib/data";
import { communityText as c } from "@/lib/i18n/sr/community";
import { rateLimit } from "@/lib/rate-limit";
import { getIpHash } from "@/lib/request";
import type { ActionResult } from "@/lib/types";
import { fail, failValidation, str } from "./action-helpers";
import { commentSchema } from "./validation";

/** Javna forma za komentar. Komentar uvek ulazi kao PENDING dok ga autorka ne odobri. */
export async function submitComment(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  // Honeypot: botu odgovaramo „uspehom", ništa ne upisujemo.
  if (str(formData, "website") !== "") return { ok: true, data: undefined, message: c.comments.success };

  const parsed = commentSchema.safeParse({
    postId: str(formData, "postId"),
    postSlug: str(formData, "postSlug"),
    authorName: str(formData, "authorName"),
    authorEmail: str(formData, "authorEmail"),
    body: str(formData, "body"),
    website: "",
  });
  if (!parsed.success) return failValidation(parsed.error);
  const input = parsed.data;

  const ipHash = await getIpHash();
  const rl = await rateLimit({ scope: "comment", identifier: ipHash, limit: 3, windowSec: 600 });
  if (!rl.ok) return fail(c.rateLimited);

  // Samo za javno vidljiv tekst (isti filter kao javne strane).
  const post = await db.post.findFirst({
    where: { ...publishedPostWhere(), id: input.postId, slug: input.postSlug },
    select: { id: true },
  });
  if (!post) return fail(c.comments.postNotFound);

  try {
    await db.comment.create({
      data: {
        postId: post.id,
        authorName: input.authorName,
        authorEmail: input.authorEmail,
        body: input.body,
        status: "PENDING",
        ipHash,
      },
    });
  } catch (err) {
    console.error("[comments] upis nije uspeo:", err);
    return fail(c.comments.saveFailed);
  }
  return { ok: true, data: undefined, message: c.comments.success };
}
