import Link from "next/link";
import { Snowflake } from "@/components/nordic";
import { cn } from "@/lib/utils";

/** Prazno stanje liste (nema rezultata, nema tekstova). */
export function EmptyState({
  title,
  text,
  action,
  className,
}: {
  title: string;
  text?: string;
  action?: { href: string; label: string };
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-3xl border border-dashed border-border bg-card/50 px-6 py-14 text-center",
        className,
      )}
    >
      <Snowflake className="size-9 text-aurora-teal" />
      <p className="mt-4 font-heading text-2xl text-fjord">{title}</p>
      {text ? <p className="mt-2 max-w-md text-muted-foreground">{text}</p> : null}
      {action ? (
        <Link
          href={action.href}
          className="mt-6 inline-flex min-h-11 items-center rounded-lg border border-border bg-background px-4 font-medium transition-colors hover:bg-muted"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
