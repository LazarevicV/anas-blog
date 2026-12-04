import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/motion";
import { cn } from "@/lib/utils";

/** Naslov sekcije (h2) sa aurora linijom, kratkim opisom i opcionim linkom „sve". */
export function SectionHeading({
  id,
  title,
  text,
  link,
  className,
}: {
  id: string;
  title: string;
  text?: string;
  link?: { href: string; label: string };
  className?: string;
}) {
  return (
    <Reveal className={cn("mb-8 flex flex-wrap items-end justify-between gap-4", className)}>
      <div>
        <div className="aurora-rule mb-4" aria-hidden="true" />
        <h2 id={id} className="text-3xl text-fjord sm:text-4xl">
          {title}
        </h2>
        {text ? <p className="mt-2 text-muted-foreground">{text}</p> : null}
      </div>
      {link ? (
        <Link
          href={link.href}
          className="group inline-flex min-h-11 items-center gap-1.5 rounded-md text-link underline-offset-4 hover:underline"
        >
          {link.label}
          <ArrowRight
            className="size-4 transition-transform duration-200 ease-(--ease-nordic) group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      ) : null}
    </Reveal>
  );
}
