/**
 * STUB (Faza 1) — implementira podagent 4. Props su FIKSNI.
 * variant: "hero" (početna, istaknuto), "inline" (kraj teksta), "footer" (podnožje, kompaktno).
 * Mora da sadrži link „Politika privatnosti" (/privatnost).
 */
export interface NewsletterFormProps {
  variant?: "hero" | "inline" | "footer";
  /** Izvor prijave za statistiku (Subscriber.source). */
  source?: string;
  className?: string;
}

export function NewsletterForm({ className }: NewsletterFormProps) {
  return <div className={className} data-stub="newsletter-form" />;
}
