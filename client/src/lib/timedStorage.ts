export const ONE_HOUR_MS = 60 * 60 * 1000;

export const INTRO_STORAGE_KEY = 'khitameraat_intro_v4';
export const CONSULTATION_POPUP_STORAGE_KEY = 'khitameraat_consultation_popup_v1';

/**
 * Checks whether a short-lived localStorage token exists and has not yet expired.
 * Automatically clears expired or malformed legacy values so the prompt/intro can run again after TTL.
 */
export function isTimedTokenActive(key: string, nowMs: number = Date.now()): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return false;
    const expiresAt = Number(raw);
    if (Number.isFinite(expiresAt) && expiresAt > nowMs) {
      return true;
    }
    window.localStorage.removeItem(key);
    return false;
  } catch {
    return false;
  }
}

/** Stores a short-lived expiration timestamp (ms epoch) in localStorage for the given TTL. */
export function setTimedToken(
  key: string,
  ttlMs: number = ONE_HOUR_MS,
  nowMs: number = Date.now()
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, String(nowMs + ttlMs));
  } catch {
    // Ignore storage access errors in restricted privacy modes
  }
}
