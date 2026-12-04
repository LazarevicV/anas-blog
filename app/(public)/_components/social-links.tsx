import { ArrowUpRight, Mail } from "lucide-react";
import { publicText } from "@/lib/i18n/sr/public";
import { siteConfig } from "@/lib/site-config";

const LABELS: Record<string, string> = { instagram: "Instagram", linkedin: "LinkedIn", goodreads: "Goodreads" };

/** Javni email i društvene mreže iz siteConfig; ne prikazuje se ništa ako nisu popunjeni. */
export function SocialLinks({ title, showEmail = true }: { title: string; showEmail?: boolean }) {
  const email = showEmail ? siteConfig.author.email : "";
  const social = Object.entries(siteConfig.social).filter(([, url]) => url);
  if (!email && social.length === 0) return null;

  const item =
    "group flex min-h-11 items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-2 transition-colors hover:border-aurora-teal/60";
  return (
    <section aria-labelledby="mreze">
      <h2 id="mreze" className="text-xl text-fjord">
        {title}
      </h2>
      <ul className="mt-4 space-y-2">
        {email ? (
          <li>
            <a href={`mailto:${email}`} className={item}>
              <span className="flex min-w-0 items-center gap-2">
                <Mail className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="sr-only">{publicText.contact.email}: </span>
                <span className="truncate">{email}</span>
              </span>
            </a>
          </li>
        ) : null}
        {social.map(([key, url]) => (
          <li key={key}>
            <a href={url} target="_blank" rel="me noopener noreferrer" className={item}>
              <span>{LABELS[key] ?? key}</span>
              <ArrowUpRight
                className="size-4 text-muted-foreground transition-transform duration-200 ease-(--ease-nordic) group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
              <span className="sr-only"> {publicText.share.newTabHint}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
