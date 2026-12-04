import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Administracija", template: "%s · Administracija" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return <div className="flex min-h-dvh flex-1 flex-col bg-background">{children}</div>;
}
