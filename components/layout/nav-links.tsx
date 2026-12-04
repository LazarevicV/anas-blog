"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { t } from "@/lib/i18n";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const labels = {
  "nav.blog": t.common.nav.blog,
  "nav.wordOfTheDay": t.common.nav.wordOfTheDay,
  "nav.ordle": t.common.nav.ordle,
  "nav.about": t.common.nav.about,
  "nav.contact": t.common.nav.contact,
} as const;

export function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Linkovi glavne navigacije sa aktivnim stanjem (aria-current) i aurora podvlakom. */
export function NavLinks({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <ul className={className}>
      {siteConfig.nav.map((item) => {
        const active = isActivePath(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative inline-flex rounded-md px-3 py-2 text-[0.95rem] text-muted-foreground transition-colors hover:text-foreground",
                "after:bg-aurora after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:transition-transform after:duration-300 after:ease-(--ease-nordic) hover:after:scale-x-100",
                active && "text-foreground after:scale-x-100",
              )}
            >
              {labels[item.key]}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
