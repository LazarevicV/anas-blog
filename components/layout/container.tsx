import { cn } from "@/lib/utils";

/** Širina sajta sa bočnim razmakom (mobile-first). `size="prose"` za tekst (~68ch). */
export function Container({
  children,
  className,
  size = "page",
  as: Comp = "div",
}: {
  children: React.ReactNode;
  className?: string;
  size?: "page" | "prose" | "wide";
  as?: React.ElementType;
}) {
  return (
    <Comp
      className={cn(
        "mx-auto w-full px-5 sm:px-6 lg:px-8",
        size === "page" && "max-w-page",
        size === "prose" && "max-w-[calc(var(--container-prose)+2.5rem)]",
        size === "wide" && "max-w-7xl",
        className,
      )}
    >
      {children}
    </Comp>
  );
}
