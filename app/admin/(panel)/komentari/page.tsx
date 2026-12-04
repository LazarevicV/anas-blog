import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth";
import { getCommentCounts, listComments } from "@/lib/community/admin-queries";
import { commentStatusSchema } from "@/lib/community/validation";
import { communityText } from "@/lib/i18n/sr/community";
import { formatDate, toIsoString } from "@/lib/time";
import type { CommentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CommentModerationList, type ModerationComment } from "./_components/comment-moderation-list";

export const metadata: Metadata = { title: "Komentari" };

const t = communityText.admin.comments;
const STATUSES: CommentStatus[] = ["PENDING", "APPROVED", "REJECTED", "SPAM"];

function parsePage(raw: unknown): number {
  const n = Number(typeof raw === "string" ? raw : 1);
  return Number.isInteger(n) && n > 0 ? Math.min(n, 10_000) : 1;
}

async function CommentsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const status = commentStatusSchema.catch("PENDING").parse(sp.status);
  const page = parsePage(sp.page);

  const [counts, list] = await Promise.all([getCommentCounts(), listComments(status, page)]);
  const rows: ModerationComment[] = list.rows.map((r) => ({
    id: r.id,
    authorName: r.authorName,
    authorEmail: r.authorEmail,
    body: r.body,
    isAuthor: r.isAuthor,
    isReply: r.parentId !== null,
    parentExcerpt: r.parent ? `${r.parent.authorName}: ${r.parent.body.slice(0, 120)}` : null,
    createdAtLabel: formatDate(r.createdAt, "dateTime"),
    createdAtIso: toIsoString(r.createdAt),
    post: r.post,
  }));

  return (
    <div className="space-y-6">
      <nav aria-label="Status komentara" className="flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <Link
            key={s}
            href={s === "PENDING" ? "/admin/komentari" : `/admin/komentari?status=${s}`}
            aria-current={s === status ? "page" : undefined}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors",
              s === status
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card hover:bg-muted",
            )}
          >
            {t.tabs[s]}
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs tabular-nums",
                s === status ? "bg-primary-foreground/20" : "bg-muted text-muted-foreground",
              )}
            >
              {counts[s]}
            </span>
          </Link>
        ))}
      </nav>

      <CommentModerationList key={`${status}-${page}`} status={status} comments={rows} />

      {list.totalPages > 1 ? (
        <nav aria-label="Strane" className="flex items-center justify-between text-sm">
          {page > 1 ? (
            <Link className="text-link underline" href={`/admin/komentari?status=${status}&page=${page - 1}`}>
              ← Prethodna
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted-foreground">
            {page} / {list.totalPages}
          </span>
          {page < list.totalPages ? (
            <Link className="text-link underline" href={`/admin/komentari?status=${status}&page=${page + 1}`}>
              Sledeća →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </div>
  );
}

export default function AdminCommentsPage(props: PageProps<"/admin/komentari">) {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl">{t.title}</h1>
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <CommentsContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
