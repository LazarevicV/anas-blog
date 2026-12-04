import "server-only";
import { db, type Prisma } from "@/lib/db";
import type { CommentStatus } from "@/lib/types";
import { subscriberStatusSchema } from "./validation";

export const ADMIN_PAGE_SIZE = 30;

export type SubscriberStatusFilter = "PENDING" | "ACTIVE" | "UNSUBSCRIBED";

/** Brojevi komentara po statusu (za tabove). Pozivalac mora prethodno da pozove requireAdmin(). */
export async function getCommentCounts(): Promise<Record<CommentStatus, number>> {
  const rows = await db.comment.groupBy({ by: ["status"], _count: { _all: true } });
  const out: Record<CommentStatus, number> = { PENDING: 0, APPROVED: 0, REJECTED: 0, SPAM: 0 };
  for (const r of rows) out[r.status] = r._count._all;
  return out;
}

export async function listComments(status: CommentStatus, page: number) {
  const where = { status };
  const [total, rows] = await Promise.all([
    db.comment.count({ where }),
    db.comment.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      select: {
        id: true,
        authorName: true,
        authorEmail: true,
        body: true,
        isAuthor: true,
        createdAt: true,
        parentId: true,
        parent: { select: { authorName: true, body: true } },
        post: { select: { id: true, title: true, slug: true } },
      },
    }),
  ]);
  return { total, totalPages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)), rows };
}

export function subscriberWhere(params: { status?: SubscriberStatusFilter; q?: string }): Prisma.SubscriberWhereInput {
  const where: Prisma.SubscriberWhereInput = {};
  if (params.status && subscriberStatusSchema.safeParse(params.status).success) where.status = params.status;
  const q = params.q?.trim();
  if (q) where.email = { contains: q, mode: "insensitive" };
  return where;
}

export async function listSubscribers(params: { status?: SubscriberStatusFilter; q?: string; page: number }) {
  const where = subscriberWhere(params);
  const [total, rows, grouped] = await Promise.all([
    db.subscriber.count({ where }),
    db.subscriber.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (params.page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      select: { id: true, email: true, status: true, locale: true, source: true, createdAt: true, confirmedAt: true },
    }),
    db.subscriber.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const counts = { PENDING: 0, ACTIVE: 0, UNSUBSCRIBED: 0 };
  for (const g of grouped) counts[g.status] = g._count._all;
  return { total, totalPages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)), rows, counts };
}

export async function listMessages(page: number) {
  const [total, unread, rows] = await Promise.all([
    db.contactMessage.count(),
    db.contactMessage.count({ where: { isRead: false } }),
    db.contactMessage.findMany({
      orderBy: [{ createdAt: "desc" }],
      skip: (page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      select: { id: true, name: true, email: true, subject: true, message: true, isRead: true, createdAt: true },
    }),
  ]);
  return { total, unread, totalPages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)), rows };
}
