/**
 * Storage consent layer. All local persistence (localStorage now, IndexedDB
 * later) must go through `storageGet`/`storageSet` so the user's choice is
 * enforced in one place.
 *
 * The consent flag itself is the only thing written without consent — it's
 * how we remember "no".
 */

const CONSENT_KEY = "dici-storage-consent";
const APP_KEY_PREFIX = "dici-";

export type StorageConsent = "granted" | "denied" | null;

/** null means the user hasn't been asked yet (first visit). */
export function getStorageConsent(): StorageConsent {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    // storage blocked by the browser — behave as denied, don't ask
    return "denied";
  }
}

export function setStorageConsent(granted: boolean): void {
  try {
    localStorage.setItem(CONSENT_KEY, granted ? "granted" : "denied");
    if (!granted) clearAppData();
  } catch {
    // storage blocked — nothing to persist or clear
  }
}

/** Remove all app data, keeping only the consent flag. */
export function clearAppData(): void {
  try {
    const doomed = Object.keys(localStorage).filter(
      (k) => k.startsWith(APP_KEY_PREFIX) && k !== CONSENT_KEY,
    );
    doomed.forEach((k) => localStorage.removeItem(k));
  } catch {
    // storage blocked — nothing to clear
  }
}

export function storageAllowed(): boolean {
  return getStorageConsent() === "granted";
}

export function storageGet(key: string): string | null {
  if (!storageAllowed()) return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function storageSet(key: string, value: string): void {
  if (!storageAllowed()) return;
  try {
    localStorage.setItem(key, value);
  } catch {
    // quota/blocked — persistence silently pauses
  }
}
