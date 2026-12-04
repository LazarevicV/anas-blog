/**
 * Podaci o sajtu i autorki. SVE ovde su PLACEHOLDERI dok autorka ne dostavi prave podatke.
 * Ne izmišljati sadržaj o njoj: menjati samo vrednosti označene sa [PLACEHOLDER].
 * ZAJEDNIČKI FAJL (Faza 1).
 */
export const siteConfig = {
  /** [PLACEHOLDER] Ime bloga */
  name: "[IME BLOGA]",
  /** [PLACEHOLDER] Kratak slogan */
  tagline: "[SLOGAN BLOGA] — o norveškom jeziku, književnosti i kulturi",
  /** Opis za SEO i RSS (neutralan, bez ličnih podataka). */
  description:
    "Blog o norveškom jeziku, književnosti, kulturi i studiranju norveškog u Beogradu. Za studente, polaznike kurseva i ljubitelje Skandinavije.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "sr-Latn",
  defaultLocale: "sr" as const,
  timeZone: "Europe/Belgrade",

  author: {
    /** [PLACEHOLDER] Ime i prezime autorke */
    name: "[IME]",
    /** [PLACEHOLDER] Kratka biografija (1–2 rečenice) */
    shortBio:
      "[KRATKA BIOGRAFIJA] Studentkinja master studija na Filološkom fakultetu u Beogradu, smer norveški jezik i književnost.",
    /** [PLACEHOLDER] Duža biografija za stranu „O meni" (pasusi) */
    longBio: [
      "[PASUS 1 — ko je autorka i kako je počela da uči norveški]",
      "[PASUS 2 — studije na Filološkom fakultetu: osnovne studije norveškog jezika i književnosti, sada master]",
      "[PASUS 3 — o čemu piše na blogu i kome je namenjen]",
    ],
    /** [PLACEHOLDER] Portret; null = prikazuje se neutralni ilustrovani avatar */
    avatar: null as null | { src: string; alt: string; width: number; height: number },
    /** [PLACEHOLDER] Javna email adresa za kontakt (prazno = ne prikazuje se) */
    email: "",
  },

  /** [PLACEHOLDER] Društvene mreže; prazni linkovi se ne prikazuju. */
  social: {
    instagram: "",
    linkedin: "",
    goodreads: "",
  } as Record<string, string>,

  /** Glavna navigacija (labele idu kroz i18n rečnik po ključu). */
  nav: [
    { href: "/blog", key: "nav.blog" },
    { href: "/rec-dana", key: "nav.wordOfTheDay" },
    { href: "/ordle", key: "nav.ordle" },
    { href: "/o-meni", key: "nav.about" },
    { href: "/kontakt", key: "nav.contact" },
  ] as const,

  postsPerPage: 9,
} as const;

export type SiteConfig = typeof siteConfig;
