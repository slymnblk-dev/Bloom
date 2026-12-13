import { reducer, demoState, emptyLog } from '@/state/store';
import { insights } from '@/lib/insights';
import { tr, setLang } from '@/i18n';

describe('logging lives in one place (+ log screen)', () => {
  it('mood picked in the log is saved on that day', () => {
    const s = demoState({ demo: 'luteal' });
    const n = reducer(s, { type: 'mood', date: s.today, mood: 3 });
    expect(n.logs[s.today].mood).toBe(3);
  });
  it('"High energy" from the log still feeds the Insights energy pattern', () => {
    let s = demoState({ demo: 'luteal' });
    s = { ...s, logs: {} };
    expect(insights(s.cycle, s.logs).energyPhase).toBeNull();
    const days = ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26'];
    for (const d of days) s = reducer(s, { type: 'track', date: d, key: 'Energy' });
    expect(insights(s.cycle, s.logs).energyPhase).not.toBeNull();
  });
  it('a new day log starts with no energy flag', () => {
    expect(emptyLog().tracked.Energy).toBe(false);
  });
});

describe('German for the simpler Calendar', () => {
  afterEach(() => setLang('en'));
  it('day card line', () => {
    setLang('de');
    expect(tr('Luteal · day 23 · period in 6 days')).toBe('Luteal · Tag 23 · Periode in 6 Tagen');
    expect(tr('Log')).toBe('Eintragen');
  });
});
