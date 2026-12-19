import type { Locale } from "../i18n/locale.ts";
import { type AppRoute, routeMeta, SITE_NAME } from "../site/routes.ts";
import { base } from "./router.ts";

function absoluteUrl(path: string): string {
  return new URL(path, window.location.origin).toString();
}

function upsertMeta(attrName: "name" | "property", attrValue: string, content: string): void {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!(el instanceof HTMLMetaElement)) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href: string): void {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!(el instanceof HTMLLinkElement)) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

/** Updates title, description, canonical and social tags after a client-side navigation. */
export function applySeo(route: AppRoute, locale: Locale): void {
  const meta = routeMeta(route, locale);
  const canonicalUrl = absoluteUrl(`${base}${meta.path.replace(/^\//, "")}`);
  const imageUrl = absoluteUrl(`${base}logo.png`);
  document.title = meta.title;
  upsertCanonical(canonicalUrl);
  upsertMeta("name", "description", meta.description);
  upsertMeta("name", "robots", meta.robots);
  upsertMeta("property", "og:site_name", SITE_NAME);
  upsertMeta("property", "og:locale", locale === "de" ? "de_AT" : "en_GB");
  upsertMeta("property", "og:title", meta.title);
  upsertMeta("property", "og:description", meta.description);
  upsertMeta("property", "og:type", meta.ogType);
  upsertMeta("property", "og:url", canonicalUrl);
  upsertMeta("property", "og:image", imageUrl);
  upsertMeta("name", "twitter:card", "summary");
  upsertMeta("name", "twitter:title", meta.title);
  upsertMeta("name", "twitter:description", meta.description);
  upsertMeta("name", "twitter:image", imageUrl);
}
