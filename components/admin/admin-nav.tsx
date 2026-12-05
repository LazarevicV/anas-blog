"use client";

import {
  BookOpenText,
  FolderTree,
  Grid3X3,
  Images,
  Inbox,
  LayoutDashboard,
  type LucideIcon,
  Mail,
  Newspaper,
  MessageSquare,
  Tags,
  Languages,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { adminText } from "@/lib/i18n/sr/admin";
import { cn } from "@/lib/utils";

const items: { href: string; label: string; icon: LucideIcon; exact?: boolean }[] = [
  { href: "/admin", label: adminText.nav.dashboard, icon: LayoutDashboard, exact: true },
  { href: "/admin/tekstovi", label: adminText.nav.posts, icon: BookOpenText },
  { href: "/admin/mediji", label: adminText.nav.media, icon: Images },
  { href: "/admin/komentari", label: adminText.nav.comments, icon: MessageSquare },
  { href: "/admin/kategorije", label: adminText.nav.categories, icon: FolderTree },
  { href: "/admin/tagovi", label: adminText.nav.tags, icon: Tags },
  { href: "/admin/reci-dana", label: adminText.nav.words, icon: Languages },
  { href: "/admin/ordle", label: adminText.nav.ordle, icon: Grid3X3 },
  { href: "/admin/newsletter", label: adminText.nav.newsletter, icon: Newspaper },
  { href: "/admin/pretplatnici", label: adminText.nav.subscribers, icon: Mail },
  { href: "/admin/poruke", label: adminText.nav.messages, icon: Inbox },
];

function NavList({ pathname, onNavigate }: { pathname: string | null; onNavigate?: () => void }) {
  return (
    <ul className="space-y-0.5">
      {items.map(({ href, label, icon: Icon, exact }) => {
        const active =
          pathname !== null && (exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                active && "bg-sidebar-accent text-sidebar-accent-foreground",
              )}
            >
              <Icon className={cn("size-4.5 shrink-0", active ? "text-fjord" : "text-muted-foreground")} />
              <span>{label}</span>
              {active ? <span aria-hidden className="ml-auto h-4 w-0.5 rounded-full bg-aurora-teal" /> : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ActiveNavList({ onNavigate }: { onNavigate?: () => void }) {
  return <NavList pathname={usePathname()} onNavigate={onNavigate} />;
}

/** usePathname je runtime podatak (dinamičke rute) → Suspense; fallback je ista lista bez aktivne stavke. */
export function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label={adminText.nav.label}>
      <Suspense fallback={<NavList pathname={null} onNavigate={onNavigate} />}>
        <ActiveNavList onNavigate={onNavigate} />
      </Suspense>
    </nav>
  );
}
