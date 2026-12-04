/**
 * Kolačić-nagoveštaj da je administratorka prijavljena. NIJE bezbednosna provera (čita ga javni deo
 * u browseru samo da bi prikazao prečicu ka adminu); pristup i dalje štite proxy i requireAdmin().
 * Postavlja ga i briše `proxy.ts` na /admin zahtevima.
 */
export const ADMIN_HINT_COOKIE = "admin_hint";
