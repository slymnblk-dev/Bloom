// In-memory storage for unit tests (the phone uses encrypted SQLite).
let mem: Record<string, string> = {};
export const storage = {
  async load() { return mem.state ?? null; },
  async save(json: string) { mem.state = json; },
  async keepCorrupt(raw: string) { mem['corrupt-' + Date.now()] = raw; },
  async clear() { mem = {}; },
  _dump: () => mem,
};
