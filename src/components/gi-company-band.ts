import { html, LitElement } from "lit";
import { customElement } from "lit/decorators.js";
import { type Company, companies } from "../data/profile.ts";
import { LocaleController } from "../i18n/locale.ts";
import { ui } from "../i18n/ui.ts";
import { base } from "../utils/router.ts";

/** Endless, slow band of the companies I worked for. Pauses on hover; static with reduced motion. */
@customElement("gi-company-band")
export class GiCompanyBand extends LitElement {
  private i18n = new LocaleController(this);

  createRenderRoot() {
    return this;
  }

  private item(c: Company, hidden: boolean) {
    return html`<li class="company" aria-hidden=${hidden ? "true" : "false"}>
      ${
        c.logo
          ? html`<img
              src=${`${base}${c.logo}`}
              alt=${hidden ? "" : c.name}
              width=${(c.width ?? 64) / 2}
              height="32"
              loading="lazy"
            />`
          : html`<span class="company-name">${c.name}</span>`
      }
    </li>`;
  }

  render() {
    const label = ui(this.i18n.locale).home.companiesLabel;
    return html`
      <section class="company-band" aria-label=${label}>
        <div class="company-viewport">
          <ul class="company-track">
            ${companies.map((c) => this.item(c, false))} ${companies.map((c) => this.item(c, true))}
          </ul>
        </div>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "gi-company-band": GiCompanyBand;
  }
}
