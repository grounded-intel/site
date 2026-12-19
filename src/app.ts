import "@fontsource/ibm-plex-sans/300.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./styles/main.css";
import { html, LitElement, type PropertyValues } from "lit";
import { customElement, state } from "lit/decorators.js";
import { captureOutboundLinkClicked, initAnalytics } from "./analytics/posthog.ts";
import "./components/gi-consent-banner.ts";
import "./components/gi-footer.ts";
import "./components/gi-header.ts";
import "./pages/gi-about.ts";
import "./pages/gi-contact.ts";
import "./pages/gi-home.ts";
import "./pages/gi-legal.ts";
import "./pages/gi-not-found.ts";
import { getLocale, initLocale, LocaleController, preferredLocale, setLocale } from "./i18n/locale.ts";
import { ui } from "./i18n/ui.ts";
import type { AppRoute } from "./site/routes.ts";
import { APP_NAVIGATE_EVENT, hrefFor, localeFromPathname, pathToRoute } from "./utils/router.ts";
import { applySeo } from "./utils/seo.ts";

initLocale(localeFromPathname(window.location.pathname));
redirectToPreferredLocale();
initAnalytics();

/**
 * First page of a visit: if the visitor prefers the other language (stored choice or browser language),
 * show the same page in that language. Crawlers have no stored choice and send English, so they stay.
 */
function redirectToPreferredLocale(): void {
  const preferred = preferredLocale();
  const route = pathToRoute(window.location.pathname);
  if (preferred === getLocale() || route.kind === "not-found") return;
  history.replaceState(
    null,
    "",
    hrefFor(route, window.location.hash.slice(1) || undefined, preferred) + window.location.search,
  );
  initLocale(preferred);
}

@customElement("gi-app")
export class GiApp extends LitElement {
  @state() private route: AppRoute = { kind: "home" };
  private i18n = new LocaleController(this, (locale) => applySeo(this.route, locale));

  /** Set on navigation; `updated()` scrolls to the hash target or to the top. */
  private scrollPending: "hash" | "top" | null = null;
  private firstSync = true;

  private onGlobalClick = (event: MouseEvent) => {
    const link = event.target instanceof Element ? event.target.closest("a") : null;
    if (!(link instanceof HTMLAnchorElement) || !link.href) return;
    try {
      captureOutboundLinkClicked(new URL(link.href, window.location.href));
    } catch {
      // Ignore malformed links.
    }
  };

  /** Light DOM, so the global stylesheet applies to every component. */
  createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.syncRouteFromPath();
    window.addEventListener("popstate", this.syncRouteFromPath);
    window.addEventListener(APP_NAVIGATE_EVENT, this.syncRouteFromPath);
    document.addEventListener("click", this.onGlobalClick, { capture: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener("popstate", this.syncRouteFromPath);
    window.removeEventListener(APP_NAVIGATE_EVENT, this.syncRouteFromPath);
    document.removeEventListener("click", this.onGlobalClick, { capture: true });
  }

  private syncRouteFromPath = () => {
    const next = pathToRoute(window.location.pathname);
    const locale = localeFromPathname(window.location.pathname);
    if (locale !== getLocale()) setLocale(locale, false);
    applySeo(next, locale);
    this.route = next;
    if (window.location.hash) this.scrollPending = "hash";
    else if (!this.firstSync) this.scrollPending = "top";
    this.firstSync = false;
  };

  protected updated(_changed: PropertyValues) {
    const mode = this.scrollPending;
    this.scrollPending = null;
    if (mode === "top") {
      window.scrollTo({ top: 0 });
      this.querySelector<HTMLElement>("main")?.focus({ preventScroll: true });
    } else if (mode === "hash") {
      const id = decodeURIComponent(window.location.hash.slice(1));
      // Wait one frame so child components have rendered their sections.
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }));
    }
  }

  private page() {
    const r = this.route;
    switch (r.kind) {
      case "home":
        return html`<gi-home></gi-home>`;
      case "about":
        return html`<gi-about></gi-about>`;
      case "contact":
        return html`<gi-contact></gi-contact>`;
      case "imprint":
      case "privacy":
        return html`<gi-legal .kind=${r.kind}></gi-legal>`;
      default:
        return html`<gi-not-found></gi-not-found>`;
    }
  }

  render() {
    return html`
      <a class="skip-link" href="#main">${ui(this.i18n.locale).skip}</a>
      <gi-header .route=${this.route}></gi-header>
      <main id="main" tabindex="-1">${this.page()}</main>
      <gi-footer></gi-footer>
      <gi-consent-banner></gi-consent-banner>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "gi-app": GiApp;
  }
}
