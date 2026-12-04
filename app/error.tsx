"use client";

import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main
      id="sadrzaj"
      className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-6 py-24 text-center"
    >
      <h1 className="text-3xl text-fjord">{t.common.common.error}</h1>
      <Button className="mt-8" onClick={reset}>
        {t.common.common.tryAgain}
      </Button>
    </main>
  );
}
