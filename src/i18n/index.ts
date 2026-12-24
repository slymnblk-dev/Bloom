// Tiny translation layer (no extra library). English text in the code is the
// key; German comes from de.ts. Text/TextInput in src/ui/Text.tsx translate
// automatically, so screens keep plain English strings.
import { DE, DE_PATTERNS } from './de';

export type Lang = 'en' | 'de';
export type LangSetting = 'auto' | Lang;

let current: Lang = 'en';

/** The phone's language, read without any extra library. */
export function deviceLang(): Lang {
  try {
    const loc = Intl.DateTimeFormat().resolvedOptions().locale || '';
    return loc.toLowerCase().startsWith('de') ? 'de' : 'en';
  } catch {
    return 'en';
  }
}

export const resolveLang = (s: LangSetting | undefined): Lang => (s === 'en' || s === 'de' ? s : deviceLang());
export const setLang = (l: Lang) => { current = l; };
export const getLang = () => current;

const esc = (s: string) => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
const compiled = DE_PATTERNS.map(([en, de]) => {
  const names: string[] = [];
  // {rest} may span " · " parts; every other placeholder stays inside one part.
  const src = esc(en).replace(/\{(\w+)\}/g, (_, n) => { names.push(n); return n === 'rest' ? '(.+?)' : '((?:(?! · ).)+?)'; });
  return { re: new RegExp('^' + src + '$'), names, de };
});

/** Translates one piece of text (keeps the spaces around it). */
export function tr(s: string, lang: Lang = current): string {
  if (lang === 'en' || !s) return s;
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s)!;
  const core = m[2];
  if (!core || !/[A-Za-z]/.test(core)) return s;
  return m[1] + translateCore(core) + m[3];
}

const MONTH = /^(January|February|March|April|May|June|July|August|September|October|November|December) (\d+)$/;
const DAY = /^(\w+day) (\d+) (\w+)$/;

/**
 * Button names for screen readers. They are built from parts ("Move, 30 min",
 * "Next period: Dec 15", "Journal, Monday 7 December"), so translate part by part.
 */
export function trLabel(s: string, lang: Lang = current): string {
  if (lang === 'en' || !s) return s;
  if (DE[s] !== undefined) return DE[s];
  const time = /^(.+) time, (\d\d:\d\d)$/.exec(s);
  if (time) return `${tr(time[1], lang)}: Uhrzeit ${time[2]}`;
  const edit = /^Edit (.+)$/.exec(s);
  if (edit) return `${tr(edit[1], lang)} bearbeiten`;
  const sep = s.includes(', ') ? ', ' : ': ';
  if (s.includes(sep)) return s.split(sep).map((x) => trLabel(x, lang)).join(sep);
  const m = MONTH.exec(s);
  if (m) return `${m[2]}. ${tr(m[1], lang)}`;
  const d = DAY.exec(s);
  if (d) return `${tr(d[1], lang)}, ${d[2]}. ${tr(d[3], lang)}`;
  return tr(s, lang);
}

function translateCore(core: string): string {
  const hit = DE[core];
  if (hit !== undefined) return hit;
  for (const p of compiled) {
    const r = p.re.exec(core);
    if (!r) continue;
    const vals: Record<string, string> = {};
    p.names.forEach((n, i) => { vals[n] = n === 'raw' ? r[i + 1] : tr(r[i + 1]); }); // {raw}: her own words
    return p.de.replace(/\{(\w+)\}/g, (_, n) => vals[n] ?? '');
  }
  missing(core);
  return core;
}

// In the web preview, untranslated text is collected for the tests.
const seen = new Set<string>();
function missing(s: string) {
  if (seen.has(s)) return;
  seen.add(s);
  const g = globalThis as { __i18nMissing?: string[] };
  (g.__i18nMissing ??= []).push(s);
}
