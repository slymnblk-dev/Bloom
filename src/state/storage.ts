// Web preview storage (browser). Phones use storage.native.ts (encrypted SQLite).
const KEY = 'bloom.state';

export const storage = {
  async load(): Promise<string | null> {
    try { return window.localStorage.getItem(KEY); } catch { return null; }
  },
  async save(json: string): Promise<void> {
    try { window.localStorage.setItem(KEY, json); } catch {}
  },
  async keepCorrupt(raw: string): Promise<void> {
    try { window.localStorage.setItem(KEY + '.corrupt.' + Date.now(), raw); } catch {}
  },
  async clear(): Promise<void> {
    try { Object.keys(window.localStorage).filter((k) => k.startsWith(KEY)).forEach((k) => window.localStorage.removeItem(k)); } catch {}
  },
};
