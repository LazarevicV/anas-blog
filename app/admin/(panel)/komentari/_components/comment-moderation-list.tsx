"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { deleteComments, moderateComments, replyToComment } from "@/lib/community/admin-comment-actions";
import { communityText } from "@/lib/i18n/sr/community";
import type { CommentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const t = communityText.admin.comments;

export interface ModerationComment {
  id: string;
  authorName: string;
  authorEmail: string;
  body: string;
  isAuthor: boolean;
  isReply: boolean;
  parentExcerpt: string | null;
  createdAtLabel: string;
  createdAtIso: string;
  post: { id: string; title: string; slug: string };
}

export function CommentModerationList({ status, comments }: { status: CommentStatus; comments: ModerationComment[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [replyFor, setReplyFor] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [pending, startTransition] = useTransition();

  const allSelected = comments.length > 0 && selected.size === comments.length;

  function toggle(id: string, on: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function run(task: () => Promise<{ ok: boolean; error?: string }>, onOk?: () => void) {
    startTransition(async () => {
      const res = await task();
      if (res.ok) {
        toast.success(t.done);
        setSelected(new Set());
        onOk?.();
      } else toast.error(res.error ?? communityText.genericError);
    });
  }

  const moderate = (ids: string[], next: CommentStatus) => run(() => moderateComments({ ids, status: next }));
  const remove = (ids: string[]) => {
    if (window.confirm(t.confirmDelete)) run(() => deleteComments({ ids }));
  };
  const sendReply = (parentId: string) =>
    run(
      () => replyToComment({ parentId, body: replyText }),
      () => {
        setReplyFor(null);
        setReplyText("");
      },
    );

  if (comments.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">{t.empty}</p>
    );
  }

  const ids = [...selected];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card px-4 py-3">
        <label className="flex min-h-9 items-center gap-2 text-sm">
          <Checkbox
            checked={allSelected}
            onCheckedChange={(v) => setSelected(v === true ? new Set(comments.map((c) => c.id)) : new Set())}
            aria-label={t.selectAll}
          />
          {t.selectAll}
        </label>
        {selected.size > 0 ? (
          <>
            <span className="text-sm text-muted-foreground" aria-live="polite">
              {t.selected(selected.size)}
            </span>
            <div className="flex flex-wrap gap-2">
              {status !== "APPROVED" ? (
                <Button size="sm" className="h-9" disabled={pending} onClick={() => moderate(ids, "APPROVED")}>
                  {t.approve}
                </Button>
              ) : null}
              {status !== "REJECTED" ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-9"
                  disabled={pending}
                  onClick={() => moderate(ids, "REJECTED")}
                >
                  {t.reject}
                </Button>
              ) : null}
              {status !== "SPAM" ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-9"
                  disabled={pending}
                  onClick={() => moderate(ids, "SPAM")}
                >
                  {t.spam}
                </Button>
              ) : null}
              <Button size="sm" variant="destructive" className="h-9" disabled={pending} onClick={() => remove(ids)}>
                {t.delete}
              </Button>
            </div>
          </>
        ) : null}
      </div>

      <ul className="space-y-3">
        {comments.map((c) => (
          <li
            key={c.id}
            className={cn(
              "rounded-xl border border-border bg-card p-4 shadow-soft sm:p-5",
              selected.has(c.id) && "border-ring/60",
            )}
          >
            <div className="flex gap-3">
              <Checkbox
                className="mt-1"
                checked={selected.has(c.id)}
                onCheckedChange={(v) => toggle(c.id, v === true)}
                aria-label={`Izaberi komentar: ${c.authorName}`}
              />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-semibold">{c.authorName}</span>
                  {c.isAuthor ? (
                    <span className="rounded-full bg-accent px-2 py-0.5 text-xs">
                      {communityText.comments.authorBadge}
                    </span>
                  ) : null}
                  <a
                    href={`mailto:${c.authorEmail}`}
                    className="text-sm break-all text-muted-foreground hover:text-foreground"
                  >
                    {c.authorEmail}
                  </a>
                  <time dateTime={c.createdAtIso} className="text-sm text-muted-foreground">
                    {c.createdAtLabel}
                  </time>
                </div>
                <p className="text-sm text-muted-foreground">
                  {t.onPost}:{" "}
                  <Link href={`/blog/${c.post.slug}`} target="_blank" className="text-link underline">
                    {c.post.title}
                  </Link>
                </p>
                {c.parentExcerpt ? (
                  <p className="border-l-2 border-border pl-3 text-sm text-muted-foreground">
                    {t.replyOf}: {c.parentExcerpt}
                  </p>
                ) : null}
                <p className="break-words whitespace-pre-line">{c.body}</p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {status !== "APPROVED" ? (
                    <Button size="sm" className="h-9" disabled={pending} onClick={() => moderate([c.id], "APPROVED")}>
                      {t.approve}
                    </Button>
                  ) : null}
                  {status !== "REJECTED" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-9"
                      disabled={pending}
                      onClick={() => moderate([c.id], "REJECTED")}
                    >
                      {t.reject}
                    </Button>
                  ) : null}
                  {status !== "SPAM" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-9"
                      disabled={pending}
                      onClick={() => moderate([c.id], "SPAM")}
                    >
                      {t.spam}
                    </Button>
                  ) : null}
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-9"
                    aria-expanded={replyFor === c.id}
                    onClick={() => {
                      setReplyFor(replyFor === c.id ? null : c.id);
                      setReplyText("");
                    }}
                  >
                    {t.reply}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="h-9"
                    disabled={pending}
                    onClick={() => remove([c.id])}
                  >
                    {t.delete}
                  </Button>
                </div>

                {replyFor === c.id ? (
                  <div className="space-y-2 pt-2">
                    <Textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={t.replyPlaceholder}
                      aria-label={t.replyPlaceholder}
                      maxLength={2000}
                      rows={3}
                    />
                    <Button
                      size="sm"
                      className="h-9"
                      disabled={pending || replyText.trim() === ""}
                      onClick={() => sendReply(c.id)}
                    >
                      {t.sendReply}
                    </Button>
                  </div>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
