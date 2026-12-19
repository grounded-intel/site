import { html, LitElement } from "lit";
import { customElement } from "lit/decorators.js";
import { company, legalName, postalAddressLines } from "../data/company.ts";
import { LocaleController } from "../i18n/locale.ts";
import { ui } from "../i18n/ui.ts";

@customElement("gi-contact-details")
export class GiContactDetails extends LitElement {
  private i18n = new LocaleController(this);

  createRenderRoot() {
    return this;
  }

  render() {
    const t = ui(this.i18n.locale).details;
    return html`
      <dl class="contact-details">
        <div>
          <dt>${t.email}</dt>
          <dd><a href=${`mailto:${company.email}`}>${company.email}</a></dd>
        </div>
        <div>
          <dt>${t.office}</dt>
          <dd>
            ${legalName()}<br />
            ${postalAddressLines().map((line, i, all) => html`${line}${i < all.length - 1 ? html`<br />` : ""}`)}
          </dd>
        </div>
        <div>
          <dt>${t.languages}</dt>
          <dd>${t.languagesValue}</dd>
        </div>
      </dl>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "gi-contact-details": GiContactDetails;
  }
}
