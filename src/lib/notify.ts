// Web preview: no notifications. Phones use notify.native.ts.
export function useReminderSync() {}
export async function askPermission(): Promise<boolean> { return true; }
export async function permissionGranted(): Promise<boolean> { return true; }
