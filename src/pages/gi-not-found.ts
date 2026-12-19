import { html, LitElement } from "lit";
import { customElement } from "lit/decorators.js";
import { LocaleController } from "../i18n/locale.ts";
import { ui } from "../i18n/ui.ts";
import { handleInternalNav, hrefFor } from "../utils/router.ts";

@customElement("gi-not-found")
export class GiNotFound extends LitElement {
  private i18n = new LocaleController(this);

  createRenderRoot() {
    return this;
  }

  render() {
    const t = ui(this.i18n.locale).notFound;
    return html`
      <section class="page page-narrow">
        <div class="container">
          <p class="eyebrow">${t.eyebrow}</p>
          <h1>${t.title}</h1>
          <p class="lead">${t.lead}</p>
          <a class="button" href=${hrefFor({ kind: "home" })} @click=${handleInternalNav}>${t.button}</a>
        </div>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "gi-not-found": GiNotFound;
  }
}
