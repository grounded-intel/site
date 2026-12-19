import { describe, expect, it } from "vitest";
import { routeMeta } from "../src/site/routes.ts";
import { buildSitemapXml, withSeoHead } from "../vite.config.ts";

const template = `<!doctype html><html lang="en"><head><title>Old</title><meta name="description" content="old" /></head><body></body></html>`;
const site = "https://grounded-intelligence.eu";

describe("withSeoHead", () => {
  it("replaces the title and description and adds canonical, social tags and JSON-LD", () => {
    const html = withSeoHead(template, routeMeta({ kind: "about" }), site);
    expect(html).not.toContain("<title>Old</title>");
    expect(html).not.toContain('content="old"');
    expect(html).toContain("<title>About Christoph Spörk | Grounded Intelligence</title>");
    expect(html).toContain(`<link rel="canonical" href="${site}/about/" />`);
    expect(html).toContain('<meta property="og:image" content="https://grounded-intelligence.eu/og/share-en.png" />');
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(html).toMatch(/<script type="application\/ld\+json">\{.*"ProfessionalService".*<\/script>/);
  });

  it("uses a trailing slash for the home canonical", () => {
    expect(withSeoHead(template, routeMeta({ kind: "home" }), site)).toContain(`href="${site}/"`);
  });
});

describe("German pages", () => {
  it("set the language, canonical and hreflang links", () => {
    const html = withSeoHead(template, routeMeta({ kind: "about" }, "de"), site);
    expect(html).toContain('<html lang="de">');
    expect(html).toContain(`<link rel="canonical" href="${site}/de/about/" />`);
    expect(html).toContain(`<link rel="alternate" hreflang="en" href="${site}/about/" />`);
    expect(html).toContain(`<link rel="alternate" hreflang="x-default" href="${site}/about/" />`);
    expect(html).toContain('<meta property="og:locale" content="de_AT" />');
  });
});

describe("buildSitemapXml", () => {
  it("lists every page with its language versions", () => {
    const xml = buildSitemapXml(site, [routeMeta({ kind: "about" }), routeMeta({ kind: "about" }, "de")]);
    expect(xml).toContain(`<loc>${site}/about/</loc>`);
    expect(xml).toContain(`<loc>${site}/de/about/</loc>`);
    expect(xml).toContain(`<xhtml:link rel="alternate" hreflang="de" href="${site}/de/about/" />`);
  });
});
