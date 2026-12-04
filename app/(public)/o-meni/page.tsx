import { ArrowRight, Mail } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { AuroraBackground } from "@/components/nordic";
import { Button } from "@/components/ui/button";
import { getCategories } from "@/lib/data";
import { publicText } from "@/lib/i18n/sr/public";
import { siteConfig } from "@/lib/site-config";
import { JsonLd } from "../_components/json-ld";
import { NordicAvatar } from "../_components/nordic-avatar";
import { SocialLinks } from "../_components/social-links";
import { absoluteUrl } from "@/lib/utils";

const t = publicText.about;
const author = siteConfig.author;

export const metadata: Metadata = {
  title: t.title,
  description: t.metaDescription,
  alternates: { canonical: "/o-meni" },
  openGraph: { type: "profile", url: "/o-meni", title: t.title, siteName: siteConfig.name, locale: "sr_RS" },
};

export default async function AboutPage() {
  const categories = await getCategories();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url: absoluteUrl("/o-meni"),
          mainEntity: { "@type": "Person", name: author.name, description: author.shortBio },
        }}
      />
      <section className="relative isolate overflow-hidden">
        <AuroraBackground intensity="subtle" />
        <Container className="grid gap-10 pt-14 pb-12 sm:pt-20 md:grid-cols-[auto_1fr] md:items-center md:gap-14">
          <Reveal className="justify-self-center md:justify-self-start">
            <div className="rounded-full bg-aurora p-1 shadow-lift">
              {author.avatar ? (
                <Image
                  src={author.avatar.src}
                  alt={author.avatar.alt}
                  width={author.avatar.width}
                  height={author.avatar.height}
                  priority
                  sizes="(min-width: 768px) 13rem, 10rem"
                  className="size-40 rounded-full object-cover sm:size-52"
                />
              ) : (
                <NordicAvatar label={t.avatarAlt} className="size-40 rounded-full sm:size-52" />
              )}
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <p lang="nb" className="text-sm font-semibold tracking-[0.14em] text-fjord-soft uppercase">
              {t.eyebrow}
            </p>
            <h1 className="mt-3 text-4xl leading-tight text-fjord sm:text-5xl">{author.name}</h1>
            <p className="mt-4 max-w-prose text-lg text-muted-foreground">{author.shortBio}</p>
          </Reveal>
        </Container>
      </section>

      <Container className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-20">
        <Reveal as="div" className="max-w-prose space-y-6 text-body text-foreground">
          <h2 className="sr-only">{t.title}</h2>
          {author.longBio.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <div className="flex flex-wrap gap-3 pt-4">
            <Button asChild size="lg" className="h-11 px-5 text-base">
              <Link href="/blog">
                {t.readPosts}
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-11 px-5 text-base">
              <Link href="/kontakt">
                <Mail data-icon="inline-start" aria-hidden="true" />
                {t.contact}
              </Link>
            </Button>
          </div>
        </Reveal>

        <aside className="space-y-10">
          {categories.length > 0 ? (
            <section aria-labelledby="teme-o-meni">
              <h2 id="teme-o-meni" className="text-xl text-fjord">
                {t.topicsTitle}
              </h2>
              <Stagger as="ul" className="mt-4 space-y-2">
                {categories.map((c) => (
                  <StaggerItem as="li" key={c.id}>
                    <Link
                      href={`/kategorije/${c.slug}`}
                      className="group flex min-h-11 items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-2 transition-colors hover:border-aurora-teal/60"
                    >
                      <span>{c.name}</span>
                      <ArrowRight
                        className="size-4 text-muted-foreground transition-transform duration-200 ease-(--ease-nordic) group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </StaggerItem>
                ))}
              </Stagger>
            </section>
          ) : null}
          <SocialLinks title={t.social} />
        </aside>
      </Container>
    </>
  );
}
