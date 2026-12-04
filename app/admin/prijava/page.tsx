import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Logo, ThemeToggle } from "@/components/layout";
import { MountainMark } from "@/components/nordic";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminSession } from "@/lib/auth";
import { safeAdminRedirect } from "@/lib/auth/redirect";
import { adminText } from "@/lib/i18n/sr/admin";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: adminText.login.title };

async function LoginContent({ searchParams }: { searchParams: PageProps<"/admin/prijava">["searchParams"] }) {
  const sp = await searchParams;
  const next = safeAdminRedirect(typeof sp.next === "string" ? sp.next : undefined);
  if (await getAdminSession()) redirect(next);
  return <LoginForm next={next} loggedOut={sp.odjava === "1"} />;
}

export default function LoginPage(props: PageProps<"/admin/prijava">) {
  return (
    <main id="sadrzaj" className="relative flex flex-1 flex-col items-center justify-center px-4 py-12">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <MountainMark className="size-10 text-fjord" />
          <h1 className="font-heading text-3xl text-fjord">{adminText.login.title}</h1>
          <p className="text-sm text-muted-foreground">{adminText.login.description}</p>
        </div>
        <div className="rounded-2xl border bg-card p-6 shadow-soft sm:p-8">
          <Suspense
            fallback={
              <div className="space-y-5">
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
                <Skeleton className="h-11" />
              </div>
            }
          >
            <LoginContent searchParams={props.searchParams} />
          </Suspense>
        </div>
        <div className="mt-8 flex justify-center">
          <Logo className="text-sm" />
        </div>
      </div>
    </main>
  );
}
