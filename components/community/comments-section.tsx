import { Badge } from "@/components/ui/badge";
import { getApprovedComments } from "@/lib/data";
import { communityText as c } from "@/lib/i18n/sr/community";
import { formatDate, toIsoString } from "@/lib/time";
import type { PublicComment } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CommentForm } from "./comment-form";

export interface CommentsSectionProps {
  postId: string;
  postSlug: string;
}

function Initial({ name, isAuthor }: { name: string; isAuthor: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full font-heading text-lg",
        isAuthor ? "bg-aurora text-snow dark:text-background" : "bg-mist text-fjord",
      )}
    >
      {Array.from(name.trim())[0]?.toUpperCase() ?? "?"}
    </span>
  );
}

function CommentItem({ comment, nested = false }: { comment: PublicComment; nested?: boolean }) {
  return (
    <li id={`komentar-${comment.id}`} className="scroll-mt-24">
      <article className={cn("flex gap-3 sm:gap-4", nested && "rounded-xl bg-accent/50 p-3 sm:p-4")}>
        <Initial name={comment.authorName} isAuthor={comment.isAuthor} />
        <div className="min-w-0 flex-1">
          <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 className="font-sans text-base font-semibold tracking-normal">{comment.authorName}</h3>
            {comment.isAuthor ? (
              <Badge variant="secondary" className="h-6 border-aurora-teal/40 px-2.5 text-xs text-fjord">
                {c.comments.authorBadge}
              </Badge>
            ) : null}
            <time dateTime={toIsoString(comment.createdAt)} className="text-sm text-muted-foreground">
              {formatDate(comment.createdAt, "long")}
            </time>
          </header>
          {/* Čist tekst: React escapuje HTML, a whitespace-pre-line čuva prelome redova. */}
          <p className="mt-1.5 break-words whitespace-pre-line">{comment.body}</p>
          {comment.replies.length > 0 ? (
            <ul className="mt-4 space-y-4">
              {comment.replies.map((r) => (
                <CommentItem key={r.id} comment={r} nested />
              ))}
            </ul>
          ) : null}
        </div>
      </article>
    </li>
  );
}

/** Server komponenta: odobreni komentari + forma. Podaci su keširani (CACHE_TAGS.comments). */
export async function CommentsSection({ postId, postSlug }: CommentsSectionProps) {
  const comments = await getApprovedComments(postId);
  const total = comments.reduce((n, cm) => n + 1 + cm.replies.length, 0);
  const headingId = `komentari-${postId}`;

  return (
    <section aria-labelledby={headingId} className="space-y-8 border-t pt-10">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 id={headingId} className="text-2xl sm:text-3xl">
          {c.comments.title}
        </h2>
        <span className="text-muted-foreground">{c.comments.count(total)}</span>
      </div>

      {comments.length === 0 ? (
        <p className="text-muted-foreground">{c.comments.empty}</p>
      ) : (
        <ul className="space-y-8">
          {comments.map((cm) => (
            <CommentItem key={cm.id} comment={cm} />
          ))}
        </ul>
      )}

      <CommentForm postId={postId} postSlug={postSlug} />
    </section>
  );
}
