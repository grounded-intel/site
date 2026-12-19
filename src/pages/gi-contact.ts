import { html, LitElement } from "lit";
import { customElement } from "lit/decorators.js";
import { LocaleController } from "../i18n/locale.ts";
import { ui } from "../i18n/ui.ts";
import "../components/gi-contact-details.ts";
import "../components/gi-contact-form.ts";

@customElement("gi-contact")
export class GiContact extends LitElement {
  private i18n = new LocaleController(this);

  createRenderRoot() {
    return this;
  }

  render() {
    const t = ui(this.i18n.locale).contactPage;
    return html`
      <section class="page">
        <header class="page-head">
          <div class="container">
            <p class="eyebrow">${t.eyebrow}</p>
            <h1>${t.title}</h1>
            <p class="lead">${t.lead}</p>
          </div>
        </header>
        <div class="container page-body contact-grid">
          <gi-contact-details></gi-contact-details>
          <gi-contact-form></gi-contact-form>
        </div>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "gi-contact": GiContact;
  }
}
