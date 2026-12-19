import { html, LitElement } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { captureNavClicked } from "../analytics/posthog.ts";
import { LOCALES, type Locale, LocaleController } from "../i18n/locale.ts";
import { ui } from "../i18n/ui.ts";
import type { AppRoute } from "../site/routes.ts";
import { handleInternalNav, hrefFor, switchLocale } from "../utils/router.ts";
import "./gi-logo.ts";

interface NavItem {
  id: string;
  label: string;
  href: string;
  active: boolean;
}

@customElement("gi-header")
export class GiHeader extends LitElement {
  @property({ attribute: false }) route: AppRoute = { kind: "home" };
  @state() private open = false;
  private i18n = new LocaleController(this);

  createRenderRoot() {
    return this;
  }

  private items(): NavItem[] {
    const t = ui(this.i18n.locale).nav;
    const kind = this.route.kind;
    return [
      { id: "services", label: t.services, href: hrefFor({ kind: "home" }, "services"), active: false },
      { id: "about", label: t.about, href: hrefFor({ kind: "about" }), active: kind === "about" },
      { id: "contact", label: t.contact, href: hrefFor({ kind: "contact" }), active: kind === "contact" },
    ];
  }

  private onNav(target: string, e: MouseEvent) {
    captureNavClicked(target, "header");
    this.open = false;
    handleInternalNav(e);
  }

  private onLocale(locale: Locale) {
    captureNavClicked(`lang-${locale}`, "header");
    switchLocale(locale);
  }

  render() {
    const locale = this.i18n.locale;
    const t = ui(locale).nav;
    return html`
      <header class="site-header ${this.open ? "is-open" : ""}">
        <div class="container site-header-inner">
          <a class="site-header-brand" href=${hrefFor({ kind: "home" })} @click=${(e: MouseEvent) => this.onNav("home", e)}>
            <gi-logo .size=${34} wordmark></gi-logo>
          </a>
          <button
            class="site-header-toggle"
            aria-expanded=${this.open ? "true" : "false"}
            aria-controls="site-nav"
            @click=${() => {
              this.open = !this.open;
            }}
          >
            <span class="visually-hidden">${t.menu}</span><span class="bar"></span><span class="bar"></span>
          </button>
          <nav id="site-nav" class="site-nav" aria-label=${t.main}>
            ${this.items().map(
              (item) => html`
                <a
                  class="site-nav-link ${item.active ? "is-active" : ""}"
                  href=${item.href}
                  aria-current=${item.active ? "page" : "false"}
                  @click=${(e: MouseEvent) => this.onNav(item.id, e)}
                  >${item.label}</a
                >
              `,
            )}
            <div class="lang-switch" role="group" aria-label=${t.language}>
              ${LOCALES.map(
                (l) => html`<button
                  type="button"
                  lang=${l}
                  class=${l === locale ? "is-active" : ""}
                  aria-pressed=${l === locale ? "true" : "false"}
                  title=${ui(l).langName}
                  @click=${() => this.onLocale(l)}
                >
                  ${l.toUpperCase()}
                </button>`,
              )}
            </div>
            <a
              class="button button-small site-nav-cta"
              href=${hrefFor({ kind: "contact" })}
              @click=${(e: MouseEvent) => this.onNav("cta", e)}
              >${t.cta}</a
            >
          </nav>
        </div>
      </header>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "gi-header": GiHeader;
  }
}
