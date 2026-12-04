import { Rss } from "lucide-react";
import Link from "next/link";
import { NewsletterForm } from "@/components/community";
import { MountainRidge } from "@/components/nordic";
import { t } from "@/lib/i18n";
import { siteConfig } from "@/lib/site-config";
import { Container } from "./container";
import { Logo } from "./logo";
import { NavLinks } from "./nav-links";

const socialLabels: Record<string, string> = { instagram: "Instagram", linkedin: "LinkedIn", goodreads: "Goodreads" };

export function SiteFooter() {
  const social = Object.entries(siteConfig.social).filter(([, url]) => url);
  return (
    <footer className="mt-24">
      <MountainRidge className="text-mist" />
      <div className="bg-mist/60 pt-12 pb-10 dark:bg-mist">
        <Container className="grid gap-10 md:grid-cols-[1.2fr_1fr]">
          <div className="space-y-4">
            <Logo />
            <p className="max-w-sm text-muted-foreground">{siteConfig.tagline}</p>
            <nav aria-label="Podnožje">
              <NavLinks className="-ml-3 flex flex-wrap gap-x-1" />
            </nav>
          </div>
          <div className="space-y-3">
            <h2 className="text-lg">{t.common.footer.newsletterTitle}</h2>
            <p className="text-sm text-muted-foreground">{t.common.footer.newsletterText}</p>
            <NewsletterForm variant="footer" source="footer" />
          </div>
        </Container>
        <Container className="mt-10 flex flex-col gap-3 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {siteConfig.name}. {t.common.footer.rights}
          </p>
          <ul className="flex flex-wrap items-center gap-4">
            {social.map(([key, url]) => (
              <li key={key}>
                <a href={url} rel="me noopener noreferrer" target="_blank" className="hover:text-foreground">
                  {socialLabels[key] ?? key}
                </a>
              </li>
            ))}
            <li>
              <Link href="/privatnost" className="hover:text-foreground">
                {t.common.footer.privacy}
              </Link>
            </li>
            <li>
              <a href="/feed.xml" className="inline-flex items-center gap-1 hover:text-foreground">
                <Rss className="size-4" aria-hidden="true" />
                {t.common.footer.rss}
              </a>
            </li>
          </ul>
        </Container>
      </div>
    </footer>
  );
}
