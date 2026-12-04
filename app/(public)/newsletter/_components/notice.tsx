import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { communityText as c } from "@/lib/i18n/sr/community";

/** Okvir za strane potvrde/odjave. */
export function NewsletterNotice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Container size="prose" className="py-16 sm:py-24">
      <div className="space-y-6 rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-10">
        <div className="aurora-rule" aria-hidden="true" />
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
        {children}
      </div>
    </Container>
  );
}

export function InvalidNotice({ message }: { message: string }) {
  return (
    <>
      <p className="text-muted-foreground">{message}</p>
      <Button asChild variant="outline" className="h-11 px-5 text-base">
        <Link href="/">{c.newsletterPages.backHome}</Link>
      </Button>
    </>
  );
}
