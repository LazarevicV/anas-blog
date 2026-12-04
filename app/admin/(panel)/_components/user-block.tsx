import { ExternalLink, LogOut } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { adminText } from "@/lib/i18n/sr/admin";
import { logoutAction } from "../../actions";

/** Ime prijavljene, „Pogledaj sajt", tema i odjava (dinamički deo, unutar <Suspense>). */
export async function UserBlock() {
  const session = await requireAdmin();
  const display = session.name && session.name !== "[IME]" ? session.name : session.email;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 px-1">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium" title={display}>
            {display}
          </p>
          {display !== session.email ? (
            <p className="truncate text-xs text-muted-foreground" title={session.email}>
              {session.email}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">Administratorka</p>
          )}
        </div>
        <ThemeToggle className="size-11" />
      </div>
      <div className="flex gap-2">
        <Button asChild variant="outline" className="h-10 flex-1">
          <Link href="/" target="_blank" rel="noopener">
            <ExternalLink />
            {adminText.nav.viewSite}
          </Link>
        </Button>
        <form action={logoutAction}>
          <Button type="submit" variant="ghost" className="h-10" aria-label={adminText.nav.logout}>
            <LogOut />
            <span className="sr-only sm:not-sr-only">{adminText.nav.logout}</span>
          </Button>
        </form>
      </div>
    </div>
  );
}

export function UserBlockSkeleton() {
  return <div className="h-[5.5rem] animate-pulse rounded-lg bg-muted" aria-hidden />;
}
