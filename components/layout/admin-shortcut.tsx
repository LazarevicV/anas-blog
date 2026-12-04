"use client";

import { LayoutDashboard, Pencil } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { ADMIN_HINT_COOKIE } from "@/lib/auth/hint";
import { t } from "@/lib/i18n";

const noop = () => () => {};
const hasHint = () => document.cookie.split("; ").some((c) => c.startsWith(`${ADMIN_HINT_COOKIE}=`));

/** Slug teksta ako je trenutna strana /blog/<slug>. */
function postSlug(pathname: string): string | null {
  const m = /^\/blog\/([^/]+)\/?$/.exec(pathname);
  return m ? m[1]! : null;
}

/**
 * Prečica ka adminu za prijavljenu administratorku (vidi lib/auth/hint.ts). Posetioci je nikad ne vide;
 * strane ostaju statične jer se kolačić čita tek u browseru. Na strani teksta nudi i „Izmeni tekst".
 */
export function AdminShortcut() {
  const visible = useSyncExternalStore(noop, hasHint, () => false);
  const pathname = usePathname();
  if (!visible) return null;
  const slug = postSlug(pathname);

  return (
    <div role="group" aria-label={t.common.admin.label} className="flex items-center gap-1">
      {slug ? (
        <Button asChild variant="ghost" size="icon" title={t.common.admin.editPost}>
          <Link href={`/admin/tekstovi/po-slugu/${slug}`} prefetch={false} aria-label={t.common.admin.editPost}>
            <Pencil className="size-5" />
          </Link>
        </Button>
      ) : null}
      <Button asChild variant="ghost" size="icon" title={t.common.admin.panel}>
        <Link href="/admin" prefetch={false} aria-label={t.common.admin.panel}>
          <LayoutDashboard className="size-5 text-fjord" />
        </Link>
      </Button>
    </div>
  );
}
