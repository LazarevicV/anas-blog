import type { Metadata } from "next";
import { ContactForm } from "@/components/community";
import { Container } from "@/components/layout";
import { Reveal } from "@/components/motion";
import { publicText } from "@/lib/i18n/sr/public";
import { PageHeader } from "../_components/page-header";
import { SocialLinks } from "../_components/social-links";

const t = publicText.contact;

export const metadata: Metadata = {
  title: t.title,
  description: t.metaDescription,
  alternates: { canonical: "/kontakt" },
};

export default function ContactPage() {
  return (
    <>
      <PageHeader title={t.title} description={t.intro} />
      <Container className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-20">
        <Reveal className="max-w-2xl">
          <ContactForm />
        </Reveal>
        <aside>
          <SocialLinks title={t.elsewhere} />
        </aside>
      </Container>
    </>
  );
}
