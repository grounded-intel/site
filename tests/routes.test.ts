import { describe, expect, it } from "vitest";
import { getServices } from "../src/data/services.ts";
import { LOCALES } from "../src/i18n/locale.ts";
import {
  indexableRoutes,
  organisationJsonLd,
  parseRoute,
  routeMeta,
  routePath,
  splitLocale,
} from "../src/site/routes.ts";
import { pathnameWithinBase, pathToRoute } from "../src/utils/router.ts";

describe("parseRoute", () => {
  it("parses the static pages", () => {
    expect(parseRoute("/")).toEqual({ kind: "home" });
    expect(parseRoute("/about")).toEqual({ kind: "about" });
    expect(parseRoute("/about/")).toEqual({ kind: "about" });
    expect(parseRoute("/contact")).toEqual({ kind: "contact" });
    expect(parseRoute("/imprint")).toEqual({ kind: "imprint" });
    expect(parseRoute("/privacy")).toEqual({ kind: "privacy" });
  });

  it("has no sub-pages for services", () => {
    for (const s of getServices()) {
      expect(parseRoute(`/services/${s.slug}`).kind).toBe("not-found");
    }
  });

  it("returns not-found for unknown paths and slugs", () => {
    expect(parseRoute("/services/unknown").kind).toBe("not-found");
    expect(parseRoute("/services").kind).toBe("not-found");
    expect(parseRoute("/about/extra").kind).toBe("not-found");
    expect(parseRoute("/nope").kind).toBe("not-found");
  });

  it("round-trips every indexable route in both languages, with a trailing slash", () => {
    for (const locale of LOCALES) {
      for (const route of indexableRoutes()) {
        const path = routePath(route, locale);
        expect(path.endsWith("/")).toBe(true);
        expect(parseRoute(path)).toEqual(route);
        expect(splitLocale(path).locale).toBe(locale);
      }
    }
  });

  it("puts German pages below /de/", () => {
    expect(routePath({ kind: "home" }, "de")).toBe("/de/");
    expect(routePath({ kind: "about" }, "de")).toBe("/de/about/");
    expect(parseRoute("/de")).toEqual({ kind: "home" });
    expect(parseRoute("/de/imprint/")).toEqual({ kind: "imprint" });
    expect(parseRoute("/deutsch").kind).toBe("not-found");
  });
});

describe("service data", () => {
  it("has unique, URL-safe slugs", () => {
    const slugs = getServices().map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("has the same services, in the same order, in every language", () => {
    const shape = (l: (typeof LOCALES)[number]) =>
      getServices(l).map((s) => [s.slug, s.topics.length, s.technologies.length]);
    for (const l of LOCALES) expect(shape(l)).toEqual(shape("en"));
    expect(getServices("de")[0].title).not.toBe(getServices("en")[0].title);
  });
});

describe("routeMeta", () => {
  it.each(LOCALES)("gives every %s route a unique title and a description of at most 160 characters", (locale) => {
    const metas = indexableRoutes().map((r) => routeMeta(r, locale));
    expect(new Set(metas.map((m) => m.title)).size).toBe(metas.length);
    for (const m of metas) {
      expect(m.robots).toBe("index,follow");
      expect(m.description.length).toBeGreaterThan(20);
      expect(m.description.length).toBeLessThanOrEqual(160);
    }
  });

  it("links each page to both language versions", () => {
    const meta = routeMeta({ kind: "about" }, "de");
    expect(meta.path).toBe("/de/about/");
    expect(meta.alternates).toEqual([
      { hreflang: "en", path: "/about/" },
      { hreflang: "de", path: "/de/about/" },
      { hreflang: "x-default", path: "/about/" },
    ]);
  });

  it("marks unknown pages as noindex", () => {
    expect(routeMeta({ kind: "not-found", path: "/x" }).robots).toBe("noindex,follow");
  });

  it("builds organisation structured data with the office address", () => {
    const data = organisationJsonLd("https://grounded-intelligence.eu") as {
      address: Record<string, string>;
      sameAs: string[];
    };
    expect(data.address.streetAddress).toBe("Klostermanngasse 9/H3");
    expect(data.address.postalCode).toBe("1230");
    expect(data.sameAs).toContain("https://www.linkedin.com/company/grounded-intelligence-eu/");
  });
});

describe("router helpers", () => {
  it("resolves paths relative to the base", () => {
    expect(pathnameWithinBase("/about")).toBe("/about");
    expect(pathToRoute("/about")).toEqual({ kind: "about" });
  });
});
