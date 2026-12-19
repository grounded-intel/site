import type { ReactiveController, ReactiveControllerHost } from "lit";

export type Locale = "en" | "de";
export const LOCALES: readonly Locale[] = ["en", "de"];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_EVENT = "gi-locale-change";
const STORAGE_KEY = "gi-locale";

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "de";
}

/** First supported language in the browser's preference list (de-AT → de); English otherwise. */
export function detectLocale(languages: readonly string[]): Locale {
  for (const lang of languages) {
    const primary = lang.toLowerCase().split("-")[0];
    if (isLocale(primary)) return primary;
  }
  return DEFAULT_LOCALE;
}

function readStored(): Locale | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return isLocale(value) ? value : null;
  } catch {
    return null;
  }
}

let current: Locale = DEFAULT_LOCALE;

/** The visitor's preferred language: the stored choice, else the browser language. */
export function preferredLocale(): Locale {
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  return readStored() ?? detectLocale(languages);
}

/** Sets the language of the page that was opened; the address decides it. */
export function initLocale(fromAddress: Locale): Locale {
  current = fromAddress;
  document.documentElement.lang = current;
  return current;
}

export function getLocale(): Locale {
  return current;
}

/** Changes the language. The choice is stored only when the visitor uses the language switch. */
export function setLocale(next: Locale, persist = true): void {
  if (next === current) return;
  current = next;
  document.documentElement.lang = next;
  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the choice then lasts for this page view only.
    }
  }
  window.dispatchEvent(new CustomEvent(LOCALE_EVENT, { detail: next }));
}

/** Re-renders its host when the language changes. */
export class LocaleController implements ReactiveController {
  private host: ReactiveControllerHost;
  private onChange?: (locale: Locale) => void;

  constructor(host: ReactiveControllerHost, onChange?: (locale: Locale) => void) {
    this.host = host;
    this.onChange = onChange;
    host.addController(this);
  }

  get locale(): Locale {
    return current;
  }

  private handle = () => {
    this.onChange?.(current);
    this.host.requestUpdate();
  };

  hostConnected(): void {
    window.addEventListener(LOCALE_EVENT, this.handle);
  }

  hostDisconnected(): void {
    window.removeEventListener(LOCALE_EVENT, this.handle);
  }
}
