import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Snowflake } from "@/components/nordic";
import { t } from "@/lib/i18n";

export default function NotFound() {
  return (
    <main
      id="sadrzaj"
      className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-6 py-24 text-center"
    >
      <Snowflake className="size-10 text-aurora-teal" />
      <p className="mt-6 font-mono text-sm text-muted-foreground">404</p>
      <h1 className="mt-2 text-4xl text-fjord">{t.common.common.notFoundTitle}</h1>
      <p className="mt-4 text-muted-foreground">{t.common.common.notFoundText}</p>
      <Button asChild className="mt-8">
        <Link href="/">{t.common.common.backHome}</Link>
      </Button>
    </main>
  );
}
