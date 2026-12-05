import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { isEmailConfigured } from "@/lib/email";
import { communityText } from "@/lib/i18n/sr/community";
import { getWordsOfTheWeek, listNewsletterPostOptions, siteUrlProblem } from "@/lib/newsletter/compose";
import { formatDate } from "@/lib/time";
import { NewsletterComposer } from "./_components/newsletter-composer";

export const metadata: Metadata = { title: "Newsletter" };

const mailText = communityText.email;

async function NewsletterContent() {
  await requireAdmin();
  const [posts, recipientCount, words, issues] = await Promise.all([
    listNewsletterPostOptions(),
    db.subscriber.count({ where: { status: "ACTIVE" } }),
    getWordsOfTheWeek(),
    db.newsletterIssue.findMany({
      orderBy: { sentAt: "desc" },
      take: 10,
      select: {
        id: true,
        subject: true,
        sentAt: true,
        recipientCount: true,
        failedCount: true,
        wordCount: true,
        post: { select: { title: true } },
      },
    }),
  ]);

  const emailReady = isEmailConfigured();
  const blockedReason = !emailReady
    ? "Slanje email-a nije podešeno: dodajte RESEND_API_KEY i EMAIL_FROM u okruženje. Pregled radi i bez toga."
    : siteUrlProblem();
  const latest = posts[0];

  return (
    <div className="space-y-12">
      <NewsletterComposer
        posts={posts}
        defaults={{
          subject: latest ? mailText.newsletterDefaultSubject(latest.title) : mailText.newsletterWeeklySubject,
          intro: "",
          postId: latest?.id ?? "",
          includeWords: words.length > 0,
        }}
        recipientCount={recipientCount}
        weekWordCount={words.length}
        canSend={emailReady}
        blockedReason={blockedReason}
      />

      <section aria-labelledby="istorija" className="space-y-4">
        <h2 id="istorija" className="font-heading text-2xl text-fjord">
          Poslata pisma
        </h2>
        {issues.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            Još nijedno pismo nije poslato.
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/60 text-left text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Poslato
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Naslov
                    </th>
                    <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">
                      Sadržaj
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">
                      Primaoci
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {issues.map((i) => (
                    <tr key={i.id}>
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                        {formatDate(i.sentAt, "dateTime")}
                      </td>
                      <td className="px-4 py-3 font-medium">{i.subject}</td>
                      <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                        {[i.post?.title, i.wordCount > 0 ? `${i.wordCount} reči` : null].filter(Boolean).join(" · ") ||
                          "—"}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                        {i.recipientCount - i.failedCount}/{i.recipientCount}
                        {i.failedCount > 0 ? (
                          <span className="ml-2 text-xs text-destructive">{i.failedCount} neuspešno</span>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminNewsletterPage() {
  return (
    <>
      <AdminPageHeader
        title="Newsletter"
        description={
          <>
            Pošaljite aktivnim pretplatnicima pregled: izabrani tekst i Reči nedelje. Svako pismo ima lični link za
            odjavu. Spisak pretplatnika je na strani{" "}
            <Link href="/admin/pretplatnici" className="text-link underline">
              Pretplatnici
            </Link>
            .
          </>
        }
      />
      <Suspense fallback={<Skeleton className="h-[32rem] w-full" />}>
        <NewsletterContent />
      </Suspense>
    </>
  );
}
