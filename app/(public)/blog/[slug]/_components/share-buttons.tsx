"use client";

import { Check, Link2, Mail, Share2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { publicText } from "@/lib/i18n/sr/public";
import { cn } from "@/lib/utils";

const t = publicText.share;

const noop = () => () => {};
/** Web Share API postoji samo u nekim browserima (uglavnom mobilnim); na serveru je uvek false. */
function useCanShare() {
  return useSyncExternalStore(
    noop,
    () => typeof navigator !== "undefined" && typeof navigator.share === "function",
    () => false,
  );
}

const btn =
  "inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground transition-[background-color,border-color,transform] duration-200 ease-(--ease-nordic) hover:border-aurora-teal/60 hover:bg-muted active:scale-[0.97]";

/** Deljenje teksta: Web Share (gde postoji), kopiranje linka i linkovi za mreže i email. */
export function ShareButtons({ url, title, className }: { url: string; title: string; className?: string }) {
  const canShare = useCanShare();
  const [copied, setCopied] = useState(false);

  async function nativeShare() {
    try {
      await navigator.share({ title, url });
    } catch {
      // korisnik je zatvorio dijalog: ništa
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success(t.copied);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t.copyFailed);
    }
  }

  const u = encodeURIComponent(url);
  const ti = encodeURIComponent(title);
  const links = [
    { label: "Facebook", aria: t.facebook, href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { label: "LinkedIn", aria: t.linkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { label: "X", aria: t.x, href: `https://x.com/intent/post?url=${u}&text=${ti}` },
  ];

  return (
    <section aria-labelledby="podeli-naslov" className={className}>
      <h2 id="podeli-naslov" className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        {t.title}
      </h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {canShare ? (
          <li>
            <button type="button" onClick={nativeShare} className={cn(btn, "border-primary bg-primary text-primary-foreground hover:bg-primary/85")}>
              <Share2 className="size-4" aria-hidden="true" />
              {t.native}
            </button>
          </li>
        ) : null}
        <li>
          <button type="button" onClick={copyLink} className={btn}>
            {copied ? (
              <Check className="size-4 text-success" aria-hidden="true" />
            ) : (
              <Link2 className="size-4" aria-hidden="true" />
            )}
            {copied ? t.copied : t.copy}
          </button>
        </li>
        {links.map((l) => (
          <li key={l.label}>
            <a href={l.href} target="_blank" rel="noopener noreferrer" aria-label={t.newTab(l.aria)} className={btn}>
              {l.label}
            </a>
          </li>
        ))}
        <li>
          <a href={`mailto:?subject=${encodeURIComponent(t.emailSubject(title))}&body=${u}`} aria-label={t.email} className={btn}>
            <Mail className="size-4" aria-hidden="true" />
            {t.emailLabel}
          </a>
        </li>
      </ul>
    </section>
  );
}
