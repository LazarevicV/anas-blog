import "server-only";
import { db } from "@/lib/db";
import type { DashboardStats } from "@/lib/types";

/**
 * Statistika za admin dashboard. NIJE keširana i NE proverava prijavu:
 * pozivalac (admin strana) MORA prethodno da pozove requireAdmin().
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const [byStatus, pending, approved, active, pendingSubs, unread, views, topPosts] = await Promise.all([
    db.post.groupBy({ by: ["status"], _count: { _all: true } }),
    db.comment.count({ where: { status: "PENDING" } }),
    db.comment.count({ where: { status: "APPROVED" } }),
    db.subscriber.count({ where: { status: "ACTIVE" } }),
    db.subscriber.count({ where: { status: "PENDING" } }),
    db.contactMessage.count({ where: { isRead: false } }),
    db.post.aggregate({ _sum: { viewCount: true } }),
    db.post.findMany({
      where: { status: { in: ["PUBLISHED", "SCHEDULED"] } },
      orderBy: { viewCount: "desc" },
      take: 5,
      select: { id: true, title: true, slug: true, viewCount: true },
    }),
  ]);
  const count = (s: string) => byStatus.find((b) => b.status === s)?._count._all ?? 0;
  return {
    posts: {
      total: byStatus.reduce((n, b) => n + b._count._all, 0),
      published: count("PUBLISHED"),
      drafts: count("DRAFT"),
      scheduled: count("SCHEDULED"),
      archived: count("ARCHIVED"),
    },
    comments: { pending, approved },
    subscribers: { active, pending: pendingSubs },
    messages: { unread },
    totalViews: views._sum.viewCount ?? 0,
    topPosts,
  };
}
