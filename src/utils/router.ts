import { getLocale, type Locale, setLocale } from "../i18n/locale.ts";
import { type AppRoute, parseRoute, routePath, splitLocale } from "../site/routes.ts";

/** Vite base, e.g. "/" or "/repo/" */
export const base = import.meta.env.BASE_URL;

export const APP_NAVIGATE_EVENT = "gi-app-navigate";

function normalizedBase(): string {
  return base.replace(/\/+$/, "");
}

/** Pathname relative to site base (leading slash). */
export function pathnameWithinBase(pathname: string): string {
  const prefix = normalizedBase();
  let p = pathname;
  if (prefix && p.startsWith(prefix)) {
    p = p.slice(prefix.length) || "/";
  }
  if (!p.startsWith("/")) p = `/${p}`;
  return p;
}

export function pathToRoute(pathname: string): AppRoute {
  return parseRoute(pathnameWithinBase(pathname));
}

/** Language of a page address: /de/… is German, everything else English. */
export function localeFromPathname(pathname: string): Locale {
  return splitLocale(pathnameWithinBase(pathname)).locale;
}

/** Absolute href (with base) for a route in the current (or given) language, optionally with an anchor. */
export function hrefFor(route: AppRoute, hash?: string, locale: Locale = getLocale()): string {
  const path = routePath(route, locale).replace(/^\//, "");
  return `${base}${path}${hash ? `#${hash}` : ""}`;
}

/** Language switch: stores the choice and opens the same page in the other language. */
export function switchLocale(next: Locale): void {
  const route = pathToRoute(window.location.pathname);
  setLocale(next);
  if (route.kind === "not-found") return;
  history.replaceState(null, "", hrefFor(route, window.location.hash.slice(1) || undefined, next));
  window.dispatchEvent(new Event(APP_NAVIGATE_EVENT));
}

/** Client-side navigation (History API); does not fire `popstate`. */
export function navigate(pathWithSearchHash: string): void {
  history.pushState(null, "", pathWithSearchHash);
  window.dispatchEvent(new Event(APP_NAVIGATE_EVENT));
}

/** Click handler for internal links: keeps the SPA, lets modified clicks open new tabs. */
export function handleInternalNav(e: MouseEvent): void {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  const a = (e.currentTarget ?? e.target) as HTMLAnchorElement;
  let url: URL;
  try {
    url = new URL(a.href);
  } catch {
    return;
  }
  if (url.origin !== window.location.origin) return;
  e.preventDefault();
  navigate(url.pathname + url.search + url.hash);
}
