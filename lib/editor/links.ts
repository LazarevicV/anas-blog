/** Validacija i normalizacija linkova: dozvoljeni su samo http, https i mailto. */
const EMAIL_RE = /^[^\s@<>()"']+@[^\s@<>()"']+\.[^\s@<>()"']+$/;
const SAFE_HREF_RE = /^(?:https?:\/\/|mailto:)/i;

/** Da li je href bezbedan za izlaz (posle normalizacije). */
export function isAllowedHref(href: unknown): href is string {
  if (typeof href !== "string") return false;
  const value = href.trim();
  if (!SAFE_HREF_RE.test(value) || /[\s<>"]/.test(value)) return false;
  try {
    const url = new URL(value);
    if (url.protocol === "mailto:") return EMAIL_RE.test(decodeURIComponent(url.pathname));
    return (url.protocol === "http:" || url.protocol === "https:") && Boolean(url.hostname);
  } catch {
    return false;
  }
}

/**
 * Pretvara unos korisnika u ispravan href ili vraća null.
 * "primer.no" → "https://primer.no", "ana@primer.no" → "mailto:ana@primer.no".
 */
export function normalizeLinkInput(input: string): string | null {
  const value = input.trim();
  if (!value) return null;
  let candidate = value;
  if (EMAIL_RE.test(value) && !/^mailto:/i.test(value)) candidate = `mailto:${value}`;
  else if (!/^[a-z][a-z0-9+.-]*:/i.test(value)) {
    if (!/^[^\s/]+\.[^\s/]{2,}/.test(value)) return null;
    candidate = `https://${value.replace(/^\/\//, "")}`;
  }
  return isAllowedHref(candidate) ? candidate : null;
}

/** Da li link vodi van sajta (dobija target="_blank" i rel="noopener noreferrer nofollow"). */
export function isExternalHref(href: string, siteUrl?: string): boolean {
  if (/^mailto:/i.test(href)) return false;
  if (!siteUrl) return true;
  try {
    return new URL(href).host !== new URL(siteUrl).host;
  } catch {
    return true;
  }
}
