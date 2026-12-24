// Skin photos in the web preview: just the picked image, nothing is stored on disk.
export async function keepPhoto(uri: string, _day: string): Promise<string> { return uri; }
export const photoUri = (p: string) => p;
export function dropPhoto(_p: string | undefined): void {}
/** Removes every file with her data that lives outside the database. */
export function wipeFiles(): void {}
export function clearOldExports(): void {}
