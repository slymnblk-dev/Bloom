// Phone storage: an SQLite database encrypted with SQLCipher. The 256-bit key is
// random, made on first launch, and kept in the iOS Keychain / Android Keystore
// (this device only). Health data never leaves the phone from here.
import * as SQLite from 'expo-sqlite';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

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
      const d = await SQLite.openDatabaseAsync('bloom.db');
      await d.execAsync(`PRAGMA key = "x'${await dbKey()}'"`);
      await d.execAsync('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY NOT NULL, v TEXT NOT NULL)');
      return d;
    })();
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
