import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth";
import { listMessages } from "@/lib/community/admin-queries";
import { communityText } from "@/lib/i18n/sr/community";
import { formatDate, toIsoString } from "@/lib/time";
import { MessageList } from "./_components/message-list";

export const metadata: Metadata = { title: "Poruke" };

const t = communityText.admin.messages;

async function MessagesContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const n = Number(typeof sp.page === "string" ? sp.page : 1);
  const page = Number.isInteger(n) && n > 0 ? Math.min(n, 10_000) : 1;

  const { rows, unread, total, totalPages } = await listMessages(page);
  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">
        Ukupno: {total} · {t.unread}: {unread}
      </p>
      <MessageList
        messages={rows.map((m) => ({
          id: m.id,
          name: m.name,
          email: m.email,
          subject: m.subject,
          message: m.message,
          isRead: m.isRead,
          createdAtLabel: formatDate(m.createdAt, "dateTime"),
          createdAtIso: toIsoString(m.createdAt),
        }))}
      />
      {totalPages > 1 ? (
        <nav aria-label="Strane" className="flex items-center justify-between text-sm">
          {page > 1 ? (
            <Link className="text-link underline" href={`/admin/poruke?page=${page - 1}`}>
              ← Prethodna
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted-foreground">
            {page} / {totalPages}
          </span>
          {page < totalPages ? (
            <Link className="text-link underline" href={`/admin/poruke?page=${page + 1}`}>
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

export default function AdminMessagesPage(props: PageProps<"/admin/poruke">) {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl">{t.title}</h1>
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <MessagesContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
