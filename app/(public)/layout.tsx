import { SiteFooter, SiteHeader, SkipLink } from "@/components/layout";

/** Javni layout (ZAJEDNIČKI, Faza 1). Stranice u app/(public) pripadaju podagentu 1. */
export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SkipLink />
      <SiteHeader />
      <main id="sadrzaj" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
