// Skin photos on the phone: kept in the app's private folder (never the camera
// roll, never uploaded). Only the file name is saved with her data, because the
// folder's full path can change when iOS updates the app.
import { Directory, File, Paths } from 'expo-file-system';

const dir = () => new Directory(Paths.document, 'skin');
const nameOf = (p: string) => p.split('/').pop() ?? p;

export async function keepPhoto(uri: string, day: string): Promise<string> {
  const d = dir();
  if (!d.exists) d.create();
  // A new name every time, so the old picture is never shown from the image cache.
  const name = `${day}-${Date.now()}.jpg`;
  await new File(uri).copy(new File(d, name));
  return name;
}
export const photoUri = (p: string) => new File(dir(), nameOf(p)).uri;

export function dropPhoto(p: string | undefined): void {
  if (!p) return;
  try { const f = new File(dir(), nameOf(p)); if (f.exists) f.delete(); } catch {}
}

/** The export file is a plain copy of her data: don't leave it lying around. */
export function clearOldExports(): void {
  try { const f = new File(Paths.cache, 'my-cycle-data.csv'); if (f.exists) f.delete(); } catch {}
}

/** Removes every file with her data that lives outside the database. */
export function wipeFiles(): void {
  try { const d = dir(); if (d.exists) d.delete(); } catch {}
  clearOldExports();
  try { // databases set aside earlier because they could not be read
    for (const f of new Directory(Paths.document, 'SQLite').list()) if (f instanceof File && f.name.startsWith('bloom-unreadable-')) f.delete();
  } catch {}
}
