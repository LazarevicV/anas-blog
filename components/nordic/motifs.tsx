import { cn } from "@/lib/utils";

/** Silueta planinskog venca (dekorativno). Boja preko `text-*`. */
export function MountainRidge({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      className={cn("block h-16 w-full text-mist", className)}
    >
      <path
        fill="currentColor"
        d="M0 120V92l110-46 70 28 120-62 95 50 80-30 130 58 90-40 150 66 85-34 120 44 110-58 90 36 140-52 50 18v70z"
      />
      <path
        fill="currentColor"
        opacity="0.5"
        d="M0 120v-14l160-30 140 26 180-38 160 34 200-30 180 32 220-28 200 24v24z"
      />
    </svg>
  );
}

/** Talas (razdelnik sekcija). */
export function WaveDivider({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 48"
      preserveAspectRatio="none"
      className={cn("block h-8 w-full text-mist", flip && "rotate-180", className)}
    >
      <path fill="currentColor" d="M0 24c120-16 240-16 360 0s240 16 360 0 240-16 360 0 240 16 360 0v24H0z" />
    </svg>
  );
}

/** Pahulja (ikonica/ukras), linijska, 24×24. */
export function Snowflake({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      className={cn("size-5", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7" />
      <path d="m9.5 3.5 2.5 2 2.5-2M9.5 20.5l2.5-2 2.5 2M4 10.2l3.1-.4-1.2-2.9M20 13.8l-3.1.4 1.2 2.9M4 13.8l3.1.4-1.2 2.9M20 10.2l-3.1-.4 1.2-2.9" />
    </svg>
  );
}

/** Mali planinski znak (logo glif). */
export function MountainMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-7", className)}>
      <defs>
        <linearGradient id="mm-aurora" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--aurora-green)" />
          <stop offset="1" stopColor="var(--aurora-violet)" />
        </linearGradient>
      </defs>
      <path d="M4 7c6-3 18-3 24 0" stroke="url(#mm-aurora)" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M2 27 12 13l5 7 4-5 9 12z" fill="currentColor" />
    </svg>
  );
}
