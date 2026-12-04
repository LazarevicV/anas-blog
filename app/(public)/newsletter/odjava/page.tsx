import type { Metadata } from "next";
import { Suspense } from "react";
import { unsubscribeFromNewsletter } from "@/lib/community/newsletter-actions";
import { getUnsubscribeTokenState } from "@/lib/community/newsletter-queries";
import { communityText as c } from "@/lib/i18n/sr/community";
import { InvalidNotice, NewsletterNotice } from "../_components/notice";
import { TokenActionForm } from "../_components/token-action-form";

export const metadata: Metadata = {
  title: c.newsletterPages.unsubscribeTitle,
  robots: { index: false, follow: false },
};

async function UnsubscribeContent({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const raw = (await searchParams).token;
  const token = typeof raw === "string" ? raw : "";
  const state = token ? await getUnsubscribeTokenState(token) : "invalid";
  const t = c.newsletterPages;

  return (
    <NewsletterNotice title={t.unsubscribeTitle}>
      {state === "invalid" ? (
        <InvalidNotice message={t.unsubscribeInvalid} />
      ) : state === "unsubscribed" ? (
        <InvalidNotice message={t.unsubscribeAlready} />
      ) : (
        <>
          <p className="text-muted-foreground">{t.unsubscribeLead}</p>
          <TokenActionForm token={token} action={unsubscribeFromNewsletter} label={t.unsubscribeButton} />
        </>
      )}
    </NewsletterNotice>
  );
}

export default function UnsubscribePage(props: PageProps<"/newsletter/odjava">) {
  return (
    <Suspense>
      <UnsubscribeContent searchParams={props.searchParams} />
    </Suspense>
  );
}
