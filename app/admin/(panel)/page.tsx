import { ArrowRight, Eye, FilePlus2, MessageSquareWarning } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth";
import { getDashboardStats } from "@/lib/data";

export const metadata: Metadata = { title: "Pregled" };

const nf = new Intl.NumberFormat("sr-Latn-RS");

function StatCard({ label, value, hint, href }: { label: string; value: number; hint?: string; href?: string }) {
  const body = (
    <>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 font-heading text-3xl text-fjord tabular-nums">{nf.format(value)}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </>
  );
  const cls = "block rounded-xl border bg-card p-5 shadow-soft";
  return href ? (
    <Link href={href} className={`${cls} transition-shadow hover:shadow-lift`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

async function Dashboard() {
  await requireAdmin();
  const s = await getDashboardStats();
  return (
    <div className="space-y-10">
      <section aria-labelledby="brzi-linkovi" className="flex flex-wrap gap-2">
        <h2 id="brzi-linkovi" className="sr-only">
          Brzi linkovi
        </h2>
        <Button asChild className="h-11">
          <Link href="/admin/tekstovi/novi">
            <FilePlus2 /> Novi tekst
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-11">
          <Link href="/admin/komentari?status=PENDING">
            <MessageSquareWarning /> Komentari na čekanju
            {s.comments.pending > 0 ? (
              <span className="ml-1 rounded-full bg-warning/15 px-2 text-xs font-semibold text-warning tabular-nums">
                {s.comments.pending}
              </span>
            ) : null}
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-11">
          <Link href="/admin/tekstovi?status=DRAFT">Nacrti ({s.posts.drafts})</Link>
        </Button>
      </section>

      <section aria-labelledby="tekstovi-stat">
        <h2 id="tekstovi-stat" className="mb-4 font-heading text-xl">
          Tekstovi
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard label="Ukupno" value={s.posts.total} href="/admin/tekstovi" />
          <StatCard label="Objavljeno" value={s.posts.published} href="/admin/tekstovi?status=PUBLISHED" />
          <StatCard label="Nacrti" value={s.posts.drafts} href="/admin/tekstovi?status=DRAFT" />
          <StatCard label="Zakazano" value={s.posts.scheduled} href="/admin/tekstovi?status=SCHEDULED" />
          <StatCard label="Arhiva" value={s.posts.archived} href="/admin/tekstovi?status=ARCHIVED" />
        </div>
      </section>

      <section aria-labelledby="zajednica-stat">
        <h2 id="zajednica-stat" className="mb-4 font-heading text-xl">
          Zajednica
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Komentari na čekanju"
            value={s.comments.pending}
            hint={`${nf.format(s.comments.approved)} odobrenih`}
            href="/admin/komentari"
          />
          <StatCard
            label="Pretplatnici"
            value={s.subscribers.active}
            hint={`${nf.format(s.subscribers.pending)} čeka potvrdu`}
            href="/admin/pretplatnici"
          />
          <StatCard label="Nepročitane poruke" value={s.messages.unread} href="/admin/poruke" />
          <StatCard label="Ukupno pregleda" value={s.totalViews} />
        </div>
      </section>

      <section aria-labelledby="top-tekstovi" className="rounded-xl border bg-card shadow-soft">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 id="top-tekstovi" className="font-heading text-xl">
            Najčitaniji tekstovi
          </h2>
          <Eye className="size-4 text-muted-foreground" aria-hidden />
        </div>
        {s.topPosts.length === 0 ? (
          <p className="px-5 py-6 text-sm text-muted-foreground">Još nema objavljenih tekstova.</p>
        ) : (
          <ol className="divide-y">
            {s.topPosts.map((p, i) => (
              <li key={p.id} className="flex items-center gap-4 px-5 py-3">
                <span className="w-5 text-sm text-muted-foreground tabular-nums">{i + 1}.</span>
                <Link href={`/admin/tekstovi/${p.id}`} className="min-w-0 flex-1 truncate hover:underline">
                  {p.title}
                </Link>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {nf.format(p.viewCount)} <span className="sr-only">pregleda</span>
                </span>
                <ArrowRight className="size-4 text-muted-foreground" aria-hidden />
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-10" aria-busy="true" aria-label="Učitavanje">
      <Skeleton className="h-11 w-80 max-w-full" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
      <Skeleton className="h-64" />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <>
      <AdminPageHeader title="Pregled" description="Stanje bloga na prvi pogled." />
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard />
      </Suspense>
    </>
  );
}
