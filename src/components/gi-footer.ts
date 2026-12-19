import { html, LitElement } from "lit";
import { customElement } from "lit/decorators.js";
import { openConsentSettings } from "../analytics/consent.ts";
import { analyticsConfigured, captureNavClicked } from "../analytics/posthog.ts";
import { company, legalName, postalAddressLines } from "../data/company.ts";
import { getServices } from "../data/services.ts";
import { LocaleController } from "../i18n/locale.ts";
import { ui } from "../i18n/ui.ts";
import type { AppRoute } from "../site/routes.ts";
import { handleInternalNav, hrefFor } from "../utils/router.ts";
import "./gi-logo.ts";

@customElement("gi-footer")
export class GiFooter extends LitElement {
  private i18n = new LocaleController(this);

  createRenderRoot() {
    return this;
  }

  private link(route: AppRoute, label: string, target: string, hash?: string) {
    return html`<a
      href=${hrefFor(route, hash)}
      @click=${(e: MouseEvent) => {
        captureNavClicked(target, "footer");
        handleInternalNav(e);
      }}
      >${label}</a
    >`;
  }

  render() {
    const locale = this.i18n.locale;
    const t = ui(locale);
    return html`
      <footer class="site-footer">
        <div class="container site-footer-grid">
          <div class="site-footer-brand">
            <gi-logo .size=${40}></gi-logo>
            <p class="site-footer-name">${legalName()}</p>
            <address>
              ${postalAddressLines().map((line) => html`${line}<br />`)}
              <a href=${`mailto:${company.email}`}>${company.email}</a>
            </address>
          </div>
          <div>
            <p class="eyebrow">${t.footer.services}</p>
            <ul class="site-footer-list">
              ${getServices(locale).map(
                (s) => html`<li>${this.link({ kind: "home" }, s.label, s.slug, `service-${s.slug}`)}</li>`,
              )}
            </ul>
          </div>
          <div>
            <p class="eyebrow">${t.footer.company}</p>
            <ul class="site-footer-list">
              <li>${this.link({ kind: "about" }, t.nav.about, "about")}</li>
              <li>${this.link({ kind: "contact" }, t.nav.contact, "contact")}</li>
              <li>${this.link({ kind: "imprint" }, t.footer.imprint, "imprint")}</li>
              <li>${this.link({ kind: "privacy" }, t.footer.privacy, "privacy")}</li>
              ${
                analyticsConfigured
                  ? html`<li><button type="button" class="link-button" @click=${openConsentSettings}>${t.footer.consentSettings}</button></li>`
                  : null
              }
            </ul>
          </div>
          <div>
            <p class="eyebrow">${t.footer.elsewhere}</p>
            <ul class="site-footer-list">
              <li><a href=${company.profiles.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
              <li><a href=${company.links.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
            </ul>
          </div>
        </div>
        <div class="container site-footer-base">
          <span>© ${new Date().getFullYear()} ${legalName()}</span>
          <span>${t.footer.location}</span>
        </div>
      </footer>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "gi-footer": GiFooter;
  }
}
