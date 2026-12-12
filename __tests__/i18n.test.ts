import { tr, setLang, resolveLang } from '@/i18n';
import { DE } from '@/i18n/de';
import { longDay, shortDay } from '@/lib/dates';

afterEach(() => setLang('en'));

describe('German', () => {
  it('English stays untouched', () => {
    expect(tr('Period in 6 days')).toBe('Period in 6 days');
  });
  it('exact texts', () => {
    setLang('de');
    expect(tr('Save')).toBe('Speichern');
    expect(tr('Hello, ')).toBe('Hallo, ');
  });
  it('texts with numbers', () => {
    setLang('de');
    expect(tr('Period in about 6 days')).toBe('Periode in etwa 6 Tagen');
    expect(tr('Period in 1 day')).toBe('Periode in 1 Tag');
    expect(tr('Cycle day 23 of 28')).toBe('Zyklustag 23 von 28');
    expect(tr('Luteal · day 23')).toBe('Luteal · Tag 23');
    expect(tr('25 min · low impact')).toBe('25 Min. · gelenkschonend');
    expect(tr('Tue, 17 Nov')).toBe('Di., 17. Nov.');
  });
  it('dates', () => {
    setLang('de');
    expect(longDay('2026-12-09')).toBe('Mittwoch, 9. Dezember');
    expect(shortDay('2026-12-09')).toBe('Mi., 9. Dezember');
    setLang('en');
    expect(longDay('2026-12-09')).toBe('Wednesday, 9 December');
  });
  it('setting wins over the phone language', () => {
    expect(resolveLang('de')).toBe('de');
    expect(resolveLang('en')).toBe('en');
  });
  it('every German text is filled in', () => {
    for (const [k, v] of Object.entries(DE)) expect([k, v.length > 0]).toEqual([k, true]);
  });
});
