import Link from "next/link";
import { Container } from "@/components/layout";
import { MountainRidge } from "@/components/nordic";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import { publicText } from "@/lib/i18n/sr/public";

/** 404 unutar javnog layout-a (layout već daje <main id="sadrzaj">, header i footer). */
export function NotFoundView({ title, text }: { title: string; text: string }) {
  return (
    <Container className="flex flex-col items-center py-24 text-center sm:py-32">
      <p className="font-mono text-sm text-muted-foreground">404</p>
      <h1 className="mt-2 text-4xl text-fjord sm:text-5xl">{title}</h1>
      <p className="mt-4 max-w-md text-muted-foreground">{text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg" className="h-11 px-5">
          <Link href="/blog">{publicText.notFound.toBlog}</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="h-11 px-5">
          <Link href="/">{t.common.common.backHome}</Link>
        </Button>
      </div>
      <MountainRidge className="mt-16 h-12 max-w-md text-mist" />
    </Container>
  );
}
