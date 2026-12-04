import { cn } from "@/lib/utils";

/**
 * Neutralni ilustrovani avatar (kada autorka nema fotografiju): planine pod aurorom.
 * Boje su tokeni (fill-* klase), pa avatar ima svoju varijantu i u tamnoj temi.
 */
export function NordicAvatar({ className, label }: { className?: string; label: string }) {
  return (
    <svg viewBox="0 0 160 160" role="img" aria-label={label} className={cn("size-40", className)}>
      <defs>
        <linearGradient id="na-aurora" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--aurora-green)" />
          <stop offset="0.5" stopColor="var(--aurora-teal)" />
          <stop offset="1" stopColor="var(--aurora-violet)" />
        </linearGradient>
        <clipPath id="na-clip">
          <circle cx="80" cy="80" r="80" />
        </clipPath>
      </defs>
      <g clipPath="url(#na-clip)">
        <rect width="160" height="160" className="fill-fjord dark:fill-card" />
        <path
          d="M-10 62c30-22 60-4 90-18s60-20 90 4"
          stroke="url(#na-aurora)"
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
          opacity="0.85"
        />
        <path
          d="M-10 80c34-16 62 0 92-12s54-14 88 6"
          stroke="url(#na-aurora)"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          opacity="0.5"
        />
        <g className="fill-snow dark:fill-fjord">
          <circle cx="122" cy="36" r="2" opacity="0.9" />
          <circle cx="40" cy="30" r="1.5" opacity="0.7" />
          <circle cx="96" cy="22" r="1.2" opacity="0.6" />
        </g>
        <path
          d="M-5 160V118l38-30 22 18 34-34 30 26 22-14 24 22v54z"
          className="fill-mist dark:fill-fjord-soft dark:opacity-40"
        />
        <path d="M-5 160v-20l46-16 40 12 44-18 40 14v28z" className="fill-background" />
      </g>
    </svg>
  );
}
