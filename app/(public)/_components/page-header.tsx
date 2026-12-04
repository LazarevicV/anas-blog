import { Reveal } from "@/components/motion";
import { AuroraBackground } from "@/components/nordic";
import { Container } from "@/components/layout";
import { cn } from "@/lib/utils";

/** Zaglavlje podstrane: mala nadnaslovna oznaka, h1, opis. Diskretna aurora u pozadini. */
export function PageHeader({
  eyebrow,
  title,
  description,
  children,
  className,
  eyebrowLang,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  /** npr. "nb" kada je nadnaslov na norveškom */
  eyebrowLang?: string;
}) {
  return (
    <header className={cn("relative isolate overflow-hidden pt-14 pb-10 sm:pt-20 sm:pb-14", className)}>
      <AuroraBackground intensity="subtle" className="[&>div:first-child]:h-[120%]" />
      <Container>
        <Reveal>
          {eyebrow ? (
            <p lang={eyebrowLang} className="mb-3 text-sm font-semibold tracking-[0.14em] text-fjord-soft uppercase">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="max-w-3xl text-4xl leading-tight text-fjord sm:text-5xl">{title}</h1>
          {description ? <div className="mt-4 max-w-prose text-body text-muted-foreground">{description}</div> : null}
          {children}
        </Reveal>
      </Container>
    </header>
  );
}
