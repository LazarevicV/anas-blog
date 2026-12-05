import { t } from "@/lib/i18n";
import { AdminShortcut } from "./admin-shortcut";
import { Container } from "./container";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { NavLinks } from "./nav-links";
import { SearchPalette } from "./search-palette";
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
          <SearchPalette />
          <ThemeToggle />
          <MobileNav />
        </div>
      </Container>
    </header>
  );
}
