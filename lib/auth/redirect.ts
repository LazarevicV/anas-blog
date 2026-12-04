/** Putanje za prijavu i bezbedan povratak posle prijave (samo relativni `/admin…` putevi). */
export const LOGIN_PATH = "/admin/prijava";
export const ADMIN_HOME = "/admin";

/**
 * Vraća bezbednu putanju za povratak posle prijave. Prihvata samo relativne putanje unutar `/admin`
 * (bez `//host`, `\`, šeme, kontrolnih karaktera i bez same strane za prijavu).
 */
export function safeAdminRedirect(value: unknown): string {
  if (typeof value !== "string" || value.length === 0 || value.length > 512) return ADMIN_HOME;
  if (!value.startsWith("/admin")) return ADMIN_HOME;
  // "/admin" mora biti ceo segment: "/admin", "/admin/…", "/admin?…", "/admin#…"
  if (!/^\/admin(?:[/?#]|$)/.test(value)) return ADMIN_HOME;
  if (/[\\\u0000-\u001f\u007f]/.test(value) || value.includes("//")) return ADMIN_HOME;
  try {
    const url = new URL(value, "http://localhost");
    if (url.origin !== "http://localhost") return ADMIN_HOME;
    if (url.pathname === LOGIN_PATH || url.pathname.startsWith(`${LOGIN_PATH}/`)) return ADMIN_HOME;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return ADMIN_HOME;
  }
}

/** Da li je putanja zaštićena admin strana (sve pod /admin osim prijave). */
export function isProtectedAdminPath(pathname: string): boolean {
  if (!/^\/admin(?:\/|$)/.test(pathname)) return false;
  return !(pathname === LOGIN_PATH || pathname.startsWith(`${LOGIN_PATH}/`));
}
