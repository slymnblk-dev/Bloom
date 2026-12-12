// Calendar dates as 'YYYY-MM-DD' strings. All math is done in UTC so a
// date never shifts by a day because of the phone's time zone.
import { getLang } from '@/i18n';

export type ISODate = string;

const DAY = 86400000;

export function toISO(d: Date): ISODate {
  return d.toISOString().slice(0, 10);
}

export function parseISO(s: ISODate): Date {
  return new Date(s + 'T00:00:00Z');
}

export function addDays(s: ISODate, n: number): ISODate {
  return toISO(new Date(parseISO(s).getTime() + n * DAY));
}

/** Whole days from a to b (b - a). */
export function diffDays(a: ISODate, b: ISODate): number {
  return Math.round((parseISO(b).getTime() - parseISO(a).getTime()) / DAY);
}

/** Local calendar date of a JS Date, as ISO. */
export function localISO(d: Date): ISODate {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_DE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const WD_DE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** 0 = Monday ... 6 = Sunday */
export function weekdayMon(s: ISODate): number {
  return (parseISO(s).getUTCDay() + 6) % 7;
}

export function parts(s: ISODate) {
  const d = parseISO(s);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), wd: d.getUTCDay() };
}

/** "Wednesday, 9 December" */
export function longDay(s: ISODate): string {
  const p = parts(s);
  if (getLang() === 'de') return `${WD_DE[p.wd]}, ${p.d}. ${MONTHS_DE[p.m]}`;
  return `${WEEKDAYS[p.wd]}, ${p.d} ${MONTHS[p.m]}`;
}

/** "Wed, 9 December" */
export function shortDay(s: ISODate): string {
  const p = parts(s);
  if (getLang() === 'de') return `${WD_DE[p.wd].slice(0, 2)}., ${p.d}. ${MONTHS_DE[p.m]}`;
  return `${WEEKDAYS[p.wd].slice(0, 3)}, ${p.d} ${MONTHS[p.m]}`;
}

/** Monday of the week that holds s. */
export function weekStart(s: ISODate): ISODate {
  return addDays(s, -weekdayMon(s));
}

export function monthKey(y: number, m: number): ISODate {
  return `${y}-${String(m + 1).padStart(2, '0')}-01`;
}

export function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
}
