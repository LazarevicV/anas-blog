import Link from "next/link";
import { Suspense } from "react";
import { AdminConfigProvider } from "@/components/admin/admin-config";
import { AdminNav } from "@/components/admin/admin-nav";
import { MobileSidebar } from "@/components/admin/mobile-sidebar";
import { SkipLink } from "@/components/layout";
import { MountainMark } from "@/components/nordic";
import { adminText } from "@/lib/i18n/sr/admin";
import { isStorageConfigured } from "@/lib/storage";
import { UserBlock, UserBlockSkeleton } from "./_components/user-block";

function Brand() {
  return (
    <Link href="/admin" className="inline-flex items-center gap-2 rounded-md font-heading text-lg text-fjord">
      <MountainMark className="size-7" />
      <span>{adminText.brand}</span>
    </Link>
  );
}

export default function AdminPanelLayout({ children }: LayoutProps<"/admin">) {
  const footer = (
    <Suspense fallback={<UserBlockSkeleton />}>
      <UserBlock />
    </Suspense>
  );
  return (
    <AdminConfigProvider value={{ storageReady: isStorageConfigured() }}>
      <SkipLink />
      <div className="flex min-h-dvh flex-1 lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
        <aside className="sticky top-0 hidden h-dvh flex-col border-r border-sidebar-border bg-sidebar lg:flex">
          <div className="px-5 pt-6 pb-4">
            <Brand />
          </div>
          <div aria-hidden className="mx-5 mb-3 h-px aurora-rule opacity-60" />
          <div className="flex-1 overflow-y-auto px-3">
            <AdminNav />
          </div>
          <div className="border-t border-sidebar-border p-3">{footer}</div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/85 px-2 backdrop-blur-md lg:hidden">
            <MobileSidebar footer={footer} />
            <Brand />
          </header>
          <main id="sadrzaj" tabIndex={-1} className="flex-1 px-4 py-6 focus:outline-none sm:px-6 lg:px-10 lg:py-10">
            <div className="mx-auto w-full max-w-6xl">{children}</div>
          </main>
        </div>
      </div>
    </AdminConfigProvider>
  );
}
