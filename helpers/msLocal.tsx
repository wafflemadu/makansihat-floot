// Small per-device settings kept in the browser (first-run flag, language, reminders).
// Every read and write is guarded: storage can be missing or blocked.

export function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeLocal(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable: the setting just lasts for this visit
  }
}

export const ONBOARDED_KEY = "makansihat-onboarded";
export const LANG_KEY = "makansihat-lang";
export const NAME_KEY = "makansihat-name";
export const msLocal = { readLocal, writeLocal };
