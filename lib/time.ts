/**
 * Vremenska zona sajta: SVE što se prikazuje ili unosi računa se u Europe/Belgrade.
 * U bazi se čuva UTC (JS Date). „Danas" (Reč dana) je kalendarski dan u Beogradu.
 * ZAJEDNIČKI FAJL (Faza 1). Bezbedno i na serveru i u browseru (nema server-only).
 *
 * Napomena za Cache Components: `new Date()` u komponenti van "use cache" blokira prerender.
 * Funkcije bez argumenta `now` zovi unutar "use cache" funkcije ili posle `await connection()`.
 */
import { TZDate } from "@date-fns/tz";

export const TIME_ZONE = "Europe/Belgrade";
export const DATE_LOCALE = "sr-Latn-RS";

type DateInput = Date | string | number;
const toDate = (d: DateInput) => (d instanceof Date ? d : new Date(d));

const fmt = {
  long: new Intl.DateTimeFormat(DATE_LOCALE, { timeZone: TIME_ZONE, day: "numeric", month: "long", year: "numeric" }),
  short: new Intl.DateTimeFormat(DATE_LOCALE, {
    timeZone: TIME_ZONE,
    day: "numeric",
    month: "numeric",
    year: "numeric",
  }),
  dayMonth: new Intl.DateTimeFormat(DATE_LOCALE, { timeZone: TIME_ZONE, day: "numeric", month: "long" }),
  dateTime: new Intl.DateTimeFormat(DATE_LOCALE, {
    timeZone: TIME_ZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }),
  time: new Intl.DateTimeFormat(DATE_LOCALE, { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit" }),
  parts: new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }),
};

export type DateStyle = keyof Omit<typeof fmt, "parts">;

/** „4. decembar 2026." (long), „4. 12. 2026." (short), „4. decembar" (dayMonth), sa vremenom (dateTime). */
export function formatDate(date: DateInput, style: DateStyle = "long"): string {
  return fmt[style].format(toDate(date));
}

/** Za <time dateTime="…">: ISO string u UTC. */
export function toIsoString(date: DateInput): string {
  return toDate(date).toISOString();
}

function belgradeParts(date: DateInput) {
  const p = Object.fromEntries(fmt.parts.formatToParts(toDate(date)).map((x) => [x.type, x.value]));
  return { year: p.year!, month: p.month!, day: p.day!, hour: p.hour!, minute: p.minute! };
}

/** Kalendarski dan u Beogradu kao "YYYY-MM-DD". */
export function belgradeDateKey(date: DateInput): string {
  const { year, month, day } = belgradeParts(date);
  return `${year}-${month}-${day}`;
}

/** Današnji dan u Beogradu ("YYYY-MM-DD"). Videti napomenu o Cache Components gore. */
export function todayInBelgrade(now: Date = new Date()): string {
  return belgradeDateKey(now);
}

/**
 * "YYYY-MM-DD" → Date u UTC ponoć, za kolone `@db.Date` (npr. WordOfTheDay.featuredOn).
 * Postgres DATE nema zonu, pa ovako upisan dan ostaje tačno taj kalendarski dan.
 */
export function dateKeyToDbDate(key: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) throw new Error(`Neispravan datum: ${key}`);
  const d = new Date(`${key}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== key) {
    throw new Error(`Neispravan datum: ${key}`);
  }
  return d;
}

/** `@db.Date` vrednost iz baze → "YYYY-MM-DD" (čita se u UTC, jer je tako i upisano). */
export function dbDateToKey(date: DateInput): string {
  return toDate(date).toISOString().slice(0, 10);
}

/**
 * Vrednost iz <input type="datetime-local"> ("YYYY-MM-DDTHH:mm"), uneta kao beogradsko vreme → UTC Date.
 * Ispravno radi i na prelazu letnje/zimsko vreme.
 */
export function fromBelgradeLocalInput(value: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!m) throw new Error(`Neispravan datum i vreme: ${value}`);
  const [, y, mo, d, h, mi] = m.map(Number) as unknown as number[];
  return new Date(new TZDate(y!, mo! - 1, d!, h!, mi!, 0, 0, TIME_ZONE).getTime());
}

/** UTC Date → "YYYY-MM-DDTHH:mm" u beogradskom vremenu, za value u <input type="datetime-local">. */
export function toBelgradeLocalInput(date: DateInput): string {
  const { year, month, day, hour, minute } = belgradeParts(date);
  return `${year}-${month}-${day}T${hour}:${minute}`;
}

/** Broj dana od epohe za beogradski kalendarski dan (za determinističku rotaciju, npr. Reč dana). */
export function dayIndex(dateKey: string): number {
  return Math.floor(dateKeyToDbDate(dateKey).getTime() / 86_400_000);
}
