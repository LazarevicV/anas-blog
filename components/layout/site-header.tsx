import { Search } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import { AdminShortcut } from "./admin-shortcut";
import { Container } from "./container";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { NavLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md supports-backdrop-filter:bg-background/70">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label={t.common.nav.mainNavigation} className="hidden md:block">
          <NavLinks className="flex items-center gap-1" />
        </nav>
        <div className="flex items-center gap-1">
          <AdminShortcut />
          <Button asChild variant="ghost" size="icon" aria-label={t.common.nav.search}>
            <Link href="/blog#pretraga">
              <Search className="size-5" />
            </Link>
          </Button>
          <ThemeToggle />
          <MobileNav />
        </div>
      </Container>
    </header>
  );
}
