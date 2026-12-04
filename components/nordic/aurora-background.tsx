import { cn } from "@/lib/utils";

/**
 * Animirana aurora (samo CSS, bez JS-a): tri zamućena sloja koji se sporo pomeraju.
 * Animira se samo transform/opacity (GPU). Uz prefers-reduced-motion ostaje statična.
 * Postavi roditelja na `relative overflow-hidden`.
 */
export function AuroraBackground({
  className,
  intensity = "normal",
}: {
  className?: string;
  intensity?: "subtle" | "normal";
}) {
  const o = intensity === "subtle" ? "opacity-40 dark:opacity-50" : "opacity-60 dark:opacity-80";
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}>
      <div className={cn("absolute inset-0", o)}>
        <div className="absolute -top-1/3 left-[-10%] h-[70%] w-[70%] animate-aurora rounded-full bg-aurora-green/50 blur-3xl will-change-transform" />
        <div className="absolute -top-1/4 right-[-15%] h-[65%] w-[65%] animate-aurora rounded-full bg-aurora-violet/45 blur-3xl will-change-transform [animation-delay:-6s] [animation-duration:22s]" />
        <div className="absolute top-[10%] left-[25%] h-[45%] w-[50%] animate-aurora rounded-full bg-aurora-teal/40 blur-3xl will-change-transform [animation-delay:-11s] [animation-duration:26s]" />
      </div>
      {/* blago utapanje u pozadinu prema dnu */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-b from-transparent to-background" />
    </div>
  );
}
