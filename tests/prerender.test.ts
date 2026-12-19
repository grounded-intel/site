import { describe, expect, it } from "vitest";
import { routeMeta } from "../src/site/routes.ts";
import { buildSitemapXml, withSeoHead } from "../vite.config.ts";

const template = `<!doctype html><html><head><title>Old</title><meta name="description" content="old" /></head><body></body></html>`;
const site = "https://grounded-intelligence.eu";

describe("withSeoHead", () => {
  it("replaces the title and description and adds canonical, social tags and JSON-LD", () => {
    const html = withSeoHead(template, routeMeta({ kind: "about" }), site);
    expect(html).not.toContain("<title>Old</title>");
    expect(html).not.toContain('content="old"');
    expect(html).toContain("<title>About Christoph Spörk | Grounded Intelligence</title>");
    expect(html).toContain(`<link rel="canonical" href="${site}/about" />`);
    expect(html).toContain('<meta property="og:image" content="https://grounded-intelligence.eu/logo.png" />');
    expect(html).toMatch(/<script type="application\/ld\+json">\{.*"ProfessionalService".*<\/script>/);
  });

  it("uses a trailing slash for the home canonical", () => {
    expect(withSeoHead(template, routeMeta({ kind: "home" }), site)).toContain(`href="${site}/"`);
  });
});

describe("buildSitemapXml", () => {
  it("lists every path under the site URL", () => {
    const xml = buildSitemapXml(site, ["/", "/about"]);
    expect(xml).toContain(`<loc>${site}/</loc>`);
    expect(xml).toContain(`<loc>${site}/about</loc>`);
  });
});
