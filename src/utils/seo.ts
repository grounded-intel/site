import type { Locale } from "../i18n/locale.ts";
import { type AppRoute, routeMeta, SITE_NAME, shareImagePath } from "../site/routes.ts";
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

function replaceAlternates(alternates: { hreflang: string; href: string }[]): void {
  for (const el of document.head.querySelectorAll('link[rel="alternate"][hreflang]')) el.remove();
  for (const a of alternates) {
    const el = document.createElement("link");
    el.rel = "alternate";
    el.hreflang = a.hreflang;
    el.href = a.href;
    document.head.appendChild(el);
  }
}

/** Updates title, description, canonical, language links and social tags after a client-side navigation. */
export function applySeo(route: AppRoute, locale: Locale): void {
  const meta = routeMeta(route, locale);
  const url = (path: string) => absoluteUrl(`${base}${path.replace(/^\//, "")}`);
  const canonicalUrl = url(meta.path);
  replaceAlternates(meta.alternates.map((a) => ({ hreflang: a.hreflang, href: url(a.path) })));
  const imageUrl = absoluteUrl(`${base}${shareImagePath(locale).replace(/^\//, "")}`);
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
  upsertMeta("name", "twitter:card", "summary_large_image");
  upsertMeta("name", "twitter:title", meta.title);
  upsertMeta("name", "twitter:description", meta.description);
  upsertMeta("name", "twitter:image", imageUrl);
}
