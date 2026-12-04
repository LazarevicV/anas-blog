import type { Metadata } from "next";
import { Suspense } from "react";
import { confirmSubscription } from "@/lib/community/newsletter-actions";
import { getConfirmTokenState } from "@/lib/community/newsletter-queries";
import { communityText as c } from "@/lib/i18n/sr/community";
import { InvalidNotice, NewsletterNotice } from "../_components/notice";
import { TokenActionForm } from "../_components/token-action-form";

export const metadata: Metadata = {
  title: c.newsletterPages.confirmTitle,
  robots: { index: false, follow: false },
};

async function ConfirmContent({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const raw = (await searchParams).token;
  const token = typeof raw === "string" ? raw : "";
  const state = token ? await getConfirmTokenState(token) : "invalid";
  const t = c.newsletterPages;

  return (
    <NewsletterNotice title={t.confirmTitle}>
      {state === "invalid" ? (
        <InvalidNotice message={t.confirmInvalid} />
      ) : state === "active" ? (
        <InvalidNotice message={t.confirmAlready} />
      ) : (
        <>
          <p className="text-muted-foreground">{t.confirmLead}</p>
          <TokenActionForm token={token} action={confirmSubscription} label={t.confirmButton} />
        </>
      )}
    </NewsletterNotice>
  );
}

export default function ConfirmPage(props: PageProps<"/newsletter/potvrda">) {
  return (
    <Suspense>
      <ConfirmContent searchParams={props.searchParams} />
    </Suspense>
  );
}
