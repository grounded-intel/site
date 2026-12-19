/// <reference types="vitest/config" />
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import { LOCALES } from "./src/i18n/locale.ts";
import {
  indexableRoutes,
  organisationJsonLd,
  type RouteMeta,
  routeMeta,
  SHARE_IMAGE,
  SITE_NAME,
  shareImagePath,
} from "./src/site/routes.ts";

/**
 * GitHub Pages: project sites are served at /repo-name/; user/org sites and custom domains use /.
 * A CNAME file means a custom domain, so the base is "/".
 */
function githubPagesBase(): string {
  if (existsSync(resolve(process.cwd(), "CNAME"))) return "/";
  const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? "").split("/");
  if (!owner || !repo || repo.toLowerCase() === `${owner.toLowerCase()}.github.io`) return "/";
  return `/${repo}/`;
}

/** Canonical site URL: SITE_URL, then CNAME, then the GitHub Pages URL. */
export function inferSiteUrl(): string {
  const explicit = process.env.SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const cnamePath = resolve(process.cwd(), "CNAME");
  if (existsSync(cnamePath)) {
    const cname = readFileSync(cnamePath, "utf8")
      .trim()
      .replace(/^https?:\/\//i, "")
      .replace(/\/+$/, "");
    if (cname) return `https://${cname}`;
  }
  const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? "").split("/");
  if (!owner || !repo) return "";
  if (repo.toLowerCase() === `${owner.toLowerCase()}.github.io`) return `https://${owner}.github.io`;
  return `https://${owner}.github.io/${repo}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** JSON for a <script> element: "<" is escaped so the content cannot close the element. */
function scriptSafeJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

const OG_LOCALE = { en: "en_GB", de: "de_AT" } as const;

export function withSeoHead(indexHtml: string, meta: RouteMeta, siteUrl: string): string {
  const canonical = `${siteUrl}${meta.path}`;
  const image = `${siteUrl}${shareImagePath(meta.locale)}`;
  const cleaned = indexHtml
    .replace(/<html lang="[^"]*"/i, `<html lang="${meta.locale}"`)
    .replace(/<title>[\s\S]*?<\/title>/gi, "")
    .replace(/<link[^>]+rel=["'](canonical|alternate)["'][^>]*>/gi, "")
    .replace(/<meta[^>]+name=["'](description|robots|twitter:[^"']+)["'][^>]*>/gi, "")
    .replace(/<meta[^>]+property=["']og:[^"']+["'][^>]*>/gi, "")
    .replace(/<script[^>]+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, "");
  const tags = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="robots" content="${meta.robots}" />`,
    ...meta.alternates.map(
      (a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${escapeHtml(`${siteUrl}${a.path}`)}" />`,
    ),
    `<meta property="og:locale" content="${OG_LOCALE[meta.locale]}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:type" content="${meta.ogType}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    `<meta property="og:image:width" content="${SHARE_IMAGE.width}" />`,
    `<meta property="og:image:height" content="${SHARE_IMAGE.height}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
    `<script type="application/ld+json">${scriptSafeJson(organisationJsonLd(siteUrl))}</script>`,
  ]
    .map((t) => `    ${t}`)
    .join("\n");
  return cleaned.replace("</head>", `${tags}\n  </head>`);
}

/** Sitemap with one entry per page and language; each entry lists its language versions (hreflang). */
export function buildSitemapXml(siteUrl: string, pages: RouteMeta[]): string {
  const urls = pages
    .map((page) => {
      const links = page.alternates
        .map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${siteUrl}${a.path}" />`)
        .join("\n");
      return `  <url>\n    <loc>${siteUrl}${page.path}</loc>\n${links}\n  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}

/** Serves index.html for SPA paths in dev, like GitHub Pages does with 404.html. */
function spaDevFallback(): Plugin {
  return {
    name: "spa-dev-fallback",
    configureServer(server) {
      return () => {
        server.middlewares.use((req, _res, next) => {
          const [pathname = "", query] = (req.url ?? "").split("?");
          if (req.method !== "GET" || pathname === "/" || /\.[a-z0-9]+$/i.test(pathname)) return next();
          if (/^\/(@|src|node_modules)/.test(pathname)) return next();
          req.url = `/index.html${query ? `?${query}` : ""}`;
          next();
        });
      };
    },
  };
}

/** Writes one index.html per route with the right head tags, plus 404.html, sitemap.xml and robots.txt. */
function prerenderRoutes(): Plugin {
  return {
    name: "prerender-routes",
    writeBundle(options) {
      const dir = options.dir ?? resolve(process.cwd(), "dist");
      const templatePath = resolve(dir, "index.html");
      if (!existsSync(templatePath)) return;
      const template = readFileSync(templatePath, "utf8");
      const siteUrl = inferSiteUrl();
      if (!siteUrl) {
        this.warn("Skipping prerender: SITE_URL, CNAME and GITHUB_REPOSITORY are not set.");
        copyFileSync(templatePath, resolve(dir, "404.html"));
        return;
      }
      const pages = indexableRoutes().flatMap((route) => LOCALES.map((locale) => routeMeta(route, locale)));
      for (const meta of pages) {
        const out = meta.path === "/" ? templatePath : resolve(dir, meta.path.replace(/^\/+/, ""), "index.html");
        mkdirSync(resolve(out, ".."), { recursive: true });
        writeFileSync(out, withSeoHead(template, meta, siteUrl), "utf8");
      }
      const notFound = routeMeta({ kind: "not-found", path: "/404" });
      writeFileSync(resolve(dir, "404.html"), withSeoHead(template, notFound, siteUrl), "utf8");
      writeFileSync(resolve(dir, "sitemap.xml"), buildSitemapXml(siteUrl, pages), "utf8");
      writeFileSync(resolve(dir, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`, "utf8");
    },
  };
}

export default defineConfig({
  base: githubPagesBase(),
  build: {
    outDir: "dist",
    sourcemap: false,
  },
  plugins: [spaDevFallback(), prerenderRoutes()],
  test: {
    environment: "happy-dom",
    include: ["tests/**/*.test.ts"],
  },
});
