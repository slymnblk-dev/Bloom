// Skin pillar logic: diary entries, her pattern by cycle day, shelf. Pure + tested.
import { CycleData, Phase, averageCycleLength, ovulationDay, phaseForDay } from './cycle';
import { ISODate, addDays, diffDays } from './dates';

export interface SkinEntry { rate?: number; zones: string[]; notes: string[]; photo?: string }
export interface Product { id: string; name: string; when: 'am' | 'pm' | 'both'; freq?: string; tip: TipKey; jar?: string }
export type TipKey = 'every' | 'luteal' | 'period' | 'daily' | 'follicular' | 'new';

export const RATES: [string, string][] = [['Rough', '#C93A6E'], ['Meh', '#E0567F'], ['Okay', '#F48FB0'], ['Good', '#F7C9D7'], ['Glowing', '#E9B949']];
export const ZONES: [string, string, number, number][] = [['forehead', 'Forehead', 62, 34], ['nose', 'Nose', 62, 74], ['cheekL', 'Left cheek', 26, 82], ['cheekR', 'Right cheek', 98, 82], ['chin', 'Chin', 62, 120]];
export const NOTES = ['Breakout', 'Oily', 'Dry', 'Redness'];
export const TIP_LABEL: Record<TipKey, string> = { every: 'Every phase', luteal: 'Great in luteal', period: 'Best on period', daily: 'Every day', follicular: 'Follicular only', new: 'New' };

/** Cycle day of a past date, from her logged starts. */
export function cycleDayOn(c: CycleData, date: ISODate): number | null {
  const s = [...c.periodStarts].sort().filter((x) => x <= date).pop();
  return s ? diffDays(s, date) + 1 : null;
}

export interface Pattern {
  logs: number; cycles: number; ready: boolean;
  bars: number[]; // breakout share per cycle day (0..1)
  peak: [number, number] | null; zone: string | null; daysBefore: number | null;
  oilyFrom: number | null; oilyCycles: number; best: [number, number] | null; bestPhase: Phase | null;
}

const MIN_LOGS = 14;

export function skinPattern(c: CycleData, skin: Record<ISODate, SkinEntry>): Pattern {
  const L = averageCycleLength(c.periodStarts, c.settings.cycleLength);
  const pl = c.settings.periodLength;
  const days = Array.from({ length: L }, () => ({ n: 0, brk: 0, oily: 0, rate: 0, rated: 0 }));
  const zoneCount: Record<string, number> = {};
  const cyc = new Set<string>(), oilyCyc = new Set<string>();
  let logs = 0;
  for (const [date, e] of Object.entries(skin)) {
    const d = cycleDayOn(c, date);
    if (!d || d > L) continue;
    logs++;
    const start = addDays(date, -(d - 1));
    cyc.add(start);
    const b = days[d - 1];
    b.n++;
    if (e.notes.includes('Breakout') || e.zones.length) { b.brk++; e.zones.forEach((z) => (zoneCount[z] = (zoneCount[z] ?? 0) + 1)); }
    if (e.notes.includes('Oily')) { b.oily++; if (d >= ovulationDay(L, pl)) oilyCyc.add(start); }
    if (e.rate != null) { b.rate += e.rate; b.rated++; }
  }
  const bars = days.map((b) => (b.n ? b.brk / b.n : 0));
  const ready = logs >= MIN_LOGS;
  const win = (vals: number[], k = 4) => {
    let best = -1, at = -1;
    for (let i = 0; i + k <= vals.length; i++) {
      const v = vals.slice(i, i + k).reduce((a, x) => a + x, 0);
      if (v > best) { best = v; at = i; }
    }
    return best > 0 ? ([at + 1, at + k] as [number, number]) : null;
  };
  const peak = ready ? win(bars) : null;
  const zone = Object.entries(zoneCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const ov = ovulationDay(L, pl);
  const oilyFrom = ready ? (days.findIndex((b, i) => i + 1 >= ov && b.n > 0 && b.oily / b.n >= 0.5) + 1 || null) : null;
  const avgRate = days.map((b) => (b.rated ? b.rate / b.rated : 0));
  const best = ready ? win(avgRate) : null;
  return {
    logs, cycles: cyc.size, ready, bars, peak, zone,
    daysBefore: peak ? L + 1 - peak[1] : null,
    oilyFrom, oilyCycles: oilyCyc.size, best,
    bestPhase: best ? phaseForDay(Math.round((best[0] + best[1]) / 2), L, pl) : null,
  };
}

/** Mia's demo diary: 2 cycles of logs that match the prototype's story. */
export function demoSkin(lastStart: ISODate, today: ISODate): Record<ISODate, SkinEntry> {
  const out: Record<ISODate, SkinEntry> = {};
  const first = addDays(lastStart, -28);
  for (let i = 0; addDays(first, i) < today; i++) {
    const date = addDays(first, i);
    const d = (i % 28) + 1;
    if (i % 5 === 3 && !(d >= 23 && d <= 28) && !(d >= 12 && d <= 15)) continue; // she skips a few days
    const brk = d >= 24 && d <= 27;
    out[date] = {
      rate: d >= 12 && d <= 15 ? 4 : brk ? 1 : d >= 20 ? 2 : 3,
      zones: brk ? ['chin'] : [],
      notes: [...(brk ? ['Breakout'] : []), ...(d >= 20 ? ['Oily'] : [])],
    };
  }
  out[today] = { rate: 1, zones: ['chin'], notes: ['Breakout', 'Oily'] };
  return out;
}

export const DEMO_SHELF: Product[] = [
  { id: 'p1', name: 'Gentle gel cleanser', when: 'both', tip: 'every', jar: '#C9B6F0' },
  { id: 'p2', name: 'Niacinamide serum', when: 'pm', tip: 'luteal', jar: '#F4B6C9' },
  { id: 'p3', name: 'Gel moisturizer', when: 'both', tip: 'luteal', jar: '#BFE3D8' },
  { id: 'p4', name: 'Rich night cream', when: 'pm', tip: 'period', jar: '#F7D9C4' },
  { id: 'p5', name: 'SPF 50 fluid', when: 'am', tip: 'daily', jar: '#FFE3A0' },
  { id: 'p6', name: 'Gentle exfoliant', when: 'pm', freq: '2x week', tip: 'follicular', jar: '#FFCDB3' },
];

export function whenLabel(p: Product) {
  const w = p.when === 'both' ? 'AM · PM' : p.when.toUpperCase();
  return p.freq ? `${w} · ${p.freq}` : w;
}

export function shelfFilter(list: Product[], tab: 0 | 1 | 2) {
  return list.filter((p) => tab === 0 || p.when === 'both' || (tab === 1 ? p.when === 'am' : p.when === 'pm'));
}
