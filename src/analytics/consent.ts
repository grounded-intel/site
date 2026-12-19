/**
 * Opt-in consent for analytics. Nothing that needs consent runs before the visitor accepts.
 * The choice itself is stored in localStorage; that needs no consent, because the visitor asked for it.
 */

export type ConsentState = "granted" | "denied";

export const CONSENT_KEY = "gi-consent";
/** Raise this when the purpose or the tools change, so every visitor is asked again. */
export const CONSENT_VERSION = 1;
export const CONSENT_CHANGE_EVENT = "gi-consent-change";
export const CONSENT_OPEN_EVENT = "gi-consent-open";

interface StoredConsent {
  v: number;
  analytics: boolean;
  at: string;
}

/** The stored choice, or null when the visitor has not decided (or decided for an older version). */
export function getConsent(storage: Storage | undefined = safeStorage()): ConsentState | null {
  try {
    const raw = storage?.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredConsent>;
    if (parsed.v !== CONSENT_VERSION || typeof parsed.analytics !== "boolean") return null;
    return parsed.analytics ? "granted" : "denied";
  } catch {
    return null;
  }
}

export function setConsent(granted: boolean, storage: Storage | undefined = safeStorage()): void {
  const value: StoredConsent = { v: CONSENT_VERSION, analytics: granted, at: new Date().toISOString() };
  try {
    storage?.setItem(CONSENT_KEY, JSON.stringify(value));
  } catch {
    // Private mode or storage full: the choice then holds for this page view only.
  }
  window.dispatchEvent(new CustomEvent<ConsentState>(CONSENT_CHANGE_EVENT, { detail: granted ? "granted" : "denied" }));
}

/** Opens the banner again, so the visitor can change or withdraw the choice. */
export function openConsentSettings(): void {
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}

function safeStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}
