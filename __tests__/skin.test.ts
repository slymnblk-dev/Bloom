import { DEMO_SHELF, cycleDayOn, shelfFilter, skinPattern, demoSkin } from '@/lib/skin';
import { demoState, freshState, reducer } from '@/state/store';

const s = demoState();

describe('skin pattern', () => {
  const p = skinPattern(s.cycle, s.skin);
  it('reads 2 cycles of diary logs', () => {
    expect(p.cycles).toBe(2);
    expect(p.logs).toBeGreaterThanOrEqual(30);
    expect(p.ready).toBe(true);
  });
  it('finds breakouts on the chin, days 24-27, 2 days before her period (prototype story)', () => {
    expect(p.peak).toEqual([24, 27]);
    expect(p.zone).toBe('chin');
    expect(p.daysBefore).toBe(2);
  });
  it('finds oily skin from day 20 in both cycles, best skin days 12-15 around ovulation', () => {
    expect(p.oilyFrom).toBe(20);
    expect(p.oilyCycles).toBe(2);
    expect(p.best).toEqual([12, 15]);
    expect(p.bestPhase).toBe('ovulation');
  });
  it('waits for 14 logs before claiming a pattern', () => {
    const few = Object.fromEntries(Object.entries(s.skin).slice(0, 10));
    const q = skinPattern(s.cycle, few);
    expect(q.ready).toBe(false);
    expect(q.peak).toBeNull();
  });
  it('ignores logs from before her first period', () => {
    expect(cycleDayOn(s.cycle, '2020-01-01')).toBeNull();
    expect(skinPattern(freshState('2026-12-09').cycle, demoSkin('2026-11-17', '2026-12-09')).logs).toBe(0);
  });
});

describe('skin actions', () => {
  it('saves a diary entry for the day', () => {
    const r = reducer(s, { type: 'skinSave', date: '2026-12-09', entry: { rate: 4, zones: [], notes: [] } });
    expect(r.skin['2026-12-09'].rate).toBe(4);
  });
  it('ticks tonight’s steps on and off', () => {
    let r = reducer(s, { type: 'routine', date: s.today, i: 2 });
    expect(r.routine[s.today]).toEqual([2]);
    r = reducer(r, { type: 'routine', date: s.today, i: 2 });
    expect(r.routine[s.today]).toEqual([]);
  });
  it('shelf tabs: morning shows AM + both, night shows PM + both', () => {
    expect(shelfFilter(DEMO_SHELF, 1).map((p) => p.name)).toEqual(['Gentle gel cleanser', 'Gel moisturizer', 'SPF 50 fluid']);
    expect(shelfFilter(DEMO_SHELF, 2)).toHaveLength(5);
  });
  it('a new product goes to the top', () => {
    const r = reducer(s, { type: 'addProduct', product: { id: 'x', name: 'Vitamin C serum', when: 'am', tip: 'new' } });
    expect(r.shelf[0].name).toBe('Vitamin C serum');
  });
});
