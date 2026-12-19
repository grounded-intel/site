/**
 * Routes and their SEO metadata. This module is pure (no DOM, no import.meta.env), so the
 * browser app and the build-time prerender in vite.config.ts use the same source.
 */
import { company } from "../data/company.ts";
import { getServices } from "../data/services.ts";
import type { Locale } from "../i18n/locale.ts";

export type AppRoute =
  | { kind: "home" }
  | { kind: "about" }
  | { kind: "contact" }
  | { kind: "privacy" }
  | { kind: "imprint" }
  | { kind: "not-found"; path: string };

export interface Alternate {
  /** hreflang value: a locale or "x-default". */
  hreflang: string;
  path: string;
}

export interface RouteMeta {
  locale: Locale;
  title: string;
  description: string;
  /** Path relative to the site root, with leading slash; pages end with a slash. */
  path: string;
  /** The same page in every language, for hreflang links. Empty for pages that are not indexed. */
  alternates: Alternate[];
  robots: "index,follow" | "noindex,follow";
  ogType: "website" | "profile";
}

export const SITE_NAME = company.name;

/** Share image for link previews (1200×630), one per language. */
export const SHARE_IMAGE = { width: 1200, height: 630 } as const;
export function shareImagePath(locale: Locale): string {
  return `/og/share-${locale}.png`;
}

/** German pages live below /de/; English pages have no prefix. */
export function splitLocale(path: string): { locale: Locale; path: string } {
  if (path === "/de" || path.startsWith("/de/")) return { locale: "de", path: path.slice(3) || "/" };
  return { locale: "en", path };
}

/** Parses a path relative to the site base (leading slash, with or without /de) into a route. */
export function parseRoute(path: string): AppRoute {
  const parts = splitLocale(path).path.split("/").filter(Boolean);
  if (parts.length === 0) return { kind: "home" };
  const [first] = parts;
  if (parts.length === 1) {
    if (first === "about") return { kind: "about" };
    if (first === "contact") return { kind: "contact" };
    if (first === "privacy") return { kind: "privacy" };
    if (first === "imprint") return { kind: "imprint" };
  }
  return { kind: "not-found", path };
}

/**
 * Path of a route relative to the site base. Pages end with a slash, because GitHub Pages serves
 * them as folder/index.html and redirects the address without the slash.
 */
export function routePath(route: AppRoute, locale: Locale = "en"): string {
  if (route.kind === "not-found") return route.path;
  const prefix = locale === "de" ? "/de" : "";
  return route.kind === "home" ? `${prefix}/` : `${prefix}/${route.kind}/`;
}

/** Every route that has a page. Used for the sitemap and the prerender. */
export function indexableRoutes(): AppRoute[] {
  return [{ kind: "home" }, { kind: "about" }, { kind: "contact" }, { kind: "privacy" }, { kind: "imprint" }];
}

const text = {
  en: {
    homeTitle: `${SITE_NAME} | IT consulting, AI and systems design in Vienna`,
    homeDescription:
      "IT consultancy in Vienna: technology consulting, systems design, engineering leadership, AI, machine learning, computer vision and cloud.",
    aboutTitle: "About Christoph Spörk",
    aboutDescription:
      "Founder of Grounded Intelligence. 20+ years in software architecture, engineering leadership, AI and computer vision.",
    contactTitle: "Contact",
    contactDescription: `Send a message to ${company.name} about your project, team or idea.`,
    privacyTitle: "Privacy notice",
    privacyDescription: `How ${company.name} processes personal data on this website.`,
    imprintTitle: "Imprint",
    imprintDescription: `Legal information about ${company.name} (Impressum).`,
    notFoundTitle: "Page not found",
    notFoundDescription: "The requested page does not exist.",
  },
  de: {
    homeTitle: `${SITE_NAME} | IT-Beratung, KI und Systemdesign in Wien`,
    homeDescription:
      "IT-Beratung in Wien: Technologieberatung, Systemdesign, Engineering-Leadership, KI, Machine Learning, Computer Vision und Cloud.",
    aboutTitle: "Über Christoph Spörk",
    aboutDescription:
      "Gründer von Grounded Intelligence. Über 20 Jahre in Softwarearchitektur, Engineering-Leadership, KI und Computer Vision.",
    contactTitle: "Kontakt",
    contactDescription: `Schreiben Sie ${company.name} zu Ihrem Projekt, Ihrem Team oder Ihrer Idee.`,
    privacyTitle: "Datenschutzerklärung",
    privacyDescription: `Wie ${company.name} auf dieser Website personenbezogene Daten verarbeitet.`,
    imprintTitle: "Impressum",
    imprintDescription: `Rechtliche Informationen zu ${company.name}.`,
    notFoundTitle: "Seite nicht gefunden",
    notFoundDescription: "Die angeforderte Seite existiert nicht.",
  },
} satisfies Record<Locale, Record<string, string>>;

function withSiteName(title: string): string {
  return `${title} | ${SITE_NAME}`;
}

/** Metadata for a route in one language. */
export function routeMeta(route: AppRoute, locale: Locale = "en"): RouteMeta {
  const t = text[locale];
  const path = routePath(route, locale);
  const alternates: Alternate[] =
    route.kind === "not-found"
      ? []
      : [
          { hreflang: "en", path: routePath(route, "en") },
          { hreflang: "de", path: routePath(route, "de") },
          { hreflang: "x-default", path: routePath(route, "en") },
        ];
  const page = (title: string, description: string, ogType: RouteMeta["ogType"] = "website"): RouteMeta => ({
    locale,
    title: withSiteName(title),
    description,
    path,
    alternates,
    robots: "index,follow",
    ogType,
  });
  switch (route.kind) {
    case "home":
      return { ...page("", t.homeDescription), title: t.homeTitle };
    case "about":
      return page(t.aboutTitle, t.aboutDescription, "profile");
    case "contact":
      return page(t.contactTitle, t.contactDescription);
    case "privacy":
      return page(t.privacyTitle, t.privacyDescription);
    case "imprint":
      return page(t.imprintTitle, t.imprintDescription);
    case "not-found":
      return { ...page(t.notFoundTitle, t.notFoundDescription), robots: "noindex,follow" };
  }
}

/** schema.org data for the organisation. Rendered as JSON-LD in every page head. */
export function organisationJsonLd(siteUrl: string): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: company.name,
    legalName: company.legalForm ? `${company.name} ${company.legalForm}` : company.name,
    url: `${siteUrl}/`,
    logo: `${siteUrl}/logo.png`,
    sameAs: Object.values(company.profiles),
    email: company.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: company.street,
      postalCode: company.postalCode,
      addressLocality: company.city,
      addressCountry: company.countryCode,
    },
    founder: { "@type": "Person", name: "Christoph Wolfgang Spörk", sameAs: Object.values(company.links) },
    areaServed: "EU",
    availableLanguage: ["en", "de"],
    knowsAbout: getServices().map((s) => s.title),
  };
}
