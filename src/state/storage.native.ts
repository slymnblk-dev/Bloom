// Phone storage: an SQLite database encrypted with SQLCipher. The 256-bit key is
// random, made on first launch, and kept in the iOS Keychain / Android Keystore
// (this device only). Health data never leaves the phone from here.
import * as SQLite from 'expo-sqlite';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import { File, Paths } from 'expo-file-system';

const KEY_NAME = 'bloom.db.key';

async function dbKey(): Promise<string> {
  let k = await SecureStore.getItemAsync(KEY_NAME);
  if (!k) {
    k = Array.from(Crypto.getRandomBytes(32), (b) => b.toString(16).padStart(2, '0')).join('');
    await SecureStore.setItemAsync(KEY_NAME, k, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
  }
  return k;
}

let dbp: Promise<SQLite.SQLiteDatabase> | null = null;
function db() {
  if (!dbp) {
    dbp = (async () => {
      // Read the key first. If the phone can't give it right now, fail here and
      // try again later: her database is fine and must stay where it is.
      const key = await dbKey();
      const open = async () => {
        const d = await SQLite.openDatabaseAsync('bloom.db');
        try {
          await d.execAsync(`PRAGMA key = "x'${key}'"`);
          await d.execAsync('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY NOT NULL, v TEXT NOT NULL)');
          return d;
        } catch (e) {
          await d.closeAsync().catch(() => {});
          throw e;
        }
      };
      try {
        return await open();
      } catch {
        // The file can't be read with this phone's key (e.g. restored from a
        // backup of another phone). Set it aside and start a clean database,
        // instead of failing on every save.
        try {
          new File(Paths.document, 'SQLite', 'bloom.db').moveSync(new File(Paths.document, 'SQLite', `bloom-unreadable-${Date.now()}.db`));
        } catch {
          await SQLite.deleteDatabaseAsync('bloom.db').catch(() => {});
        }
        return open();
      }
    })();
    dbp.catch(() => { dbp = null; }); // a failed open is retried next time
  }
  return dbp;
}

const put = async (k: string, v: string) => (await db()).runAsync('INSERT OR REPLACE INTO kv (k, v) VALUES (?, ?)', [k, v]);

export const storage = {
  async load(): Promise<string | null> {
    const r = await (await db()).getFirstAsync<{ v: string }>('SELECT v FROM kv WHERE k = ?', ['state']);
    return r?.v ?? null;
  },
  save: (json: string) => put('state', json).then(() => {}),
  keepCorrupt: (raw: string) => put('corrupt-' + Date.now(), raw).then(() => {}),
  async clear(): Promise<void> {
    await (await db()).execAsync('DELETE FROM kv');
  },
};
