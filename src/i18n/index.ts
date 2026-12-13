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

function translateCore(core: string): string {
  const hit = DE[core];
  if (hit !== undefined) return hit;
  for (const p of compiled) {
    const r = p.re.exec(core);
    if (!r) continue;
    const vals: Record<string, string> = {};
    p.names.forEach((n, i) => { vals[n] = tr(r[i + 1]); });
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
