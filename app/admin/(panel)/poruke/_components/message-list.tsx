"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteMessage, setMessageRead } from "@/lib/community/admin-inbox-actions";
import { communityText } from "@/lib/i18n/sr/community";
import { cn } from "@/lib/utils";

const t = communityText.admin.messages;

export interface AdminMessage {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  isRead: boolean;
  createdAtLabel: string;
  createdAtIso: string;
}

function mailto(m: AdminMessage): string {
  const subject = `Re: ${m.subject?.trim() || "Vaša poruka"}`;
  return `mailto:${m.email}?subject=${encodeURIComponent(subject)}`;
}

export function MessageList({ messages }: { messages: AdminMessage[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function setRead(id: string, isRead: boolean) {
    startTransition(async () => {
      const res = await setMessageRead({ id, isRead });
      if (!res.ok) toast.error(res.error);
    });
  }

  function open(m: AdminMessage) {
    const next = openId === m.id ? null : m.id;
    setOpenId(next);
    if (next && !m.isRead) setRead(m.id, true);
  }

  function remove(id: string) {
    if (!window.confirm(t.confirmDelete)) return;
    startTransition(async () => {
      const res = await deleteMessage({ id });
      if (res.ok) toast.success("Obrisano.");
      else toast.error(res.error);
    });
  }

  if (messages.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">{t.empty}</p>
    );
  }

  return (
    <ul className="space-y-3">
      {messages.map((m) => {
        const isOpen = openId === m.id;
        return (
          <li
            key={m.id}
            className={cn(
              "rounded-xl border bg-card shadow-soft",
              m.isRead ? "border-border" : "border-l-4 border-aurora-teal/60",
            )}
          >
            <button
              type="button"
              onClick={() => open(m)}
              aria-expanded={isOpen}
              className="flex min-h-14 w-full flex-col gap-1 rounded-xl px-4 py-3 text-left sm:px-5"
            >
              <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className={cn(!m.isRead && "font-semibold")}>{m.name}</span>
                {!m.isRead ? (
                  <span className="rounded-full bg-aurora-teal/20 px-2 py-0.5 text-xs font-medium">{t.unread}</span>
                ) : null}
                <time dateTime={m.createdAtIso} className="text-sm text-muted-foreground">
                  {m.createdAtLabel}
                </time>
              </span>
              <span className={cn("truncate text-sm", m.isRead ? "text-muted-foreground" : "text-foreground")}>
                {m.subject ? `${m.subject} — ` : ""}
                {m.message}
              </span>
            </button>
            {isOpen ? (
              <div className="space-y-4 border-t border-border px-4 py-4 sm:px-5">
                <dl className="grid gap-1 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-4">
                  <dt className="text-muted-foreground">Od</dt>
                  <dd className="break-all">
                    {m.name} &lt;{m.email}&gt;
                  </dd>
                  {m.subject ? (
                    <>
                      <dt className="text-muted-foreground">Tema</dt>
                      <dd>{m.subject}</dd>
                    </>
                  ) : null}
                </dl>
                <p className="break-words whitespace-pre-line">{m.message}</p>
                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm" className="h-9">
                    <a href={mailto(m)}>{t.reply}</a>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-9"
                    disabled={pending}
                    onClick={() => setRead(m.id, !m.isRead)}
                  >
                    {m.isRead ? t.markUnread : t.markRead}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="h-9"
                    disabled={pending}
                    onClick={() => remove(m.id)}
                  >
                    {t.delete}
                  </Button>
                </div>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
