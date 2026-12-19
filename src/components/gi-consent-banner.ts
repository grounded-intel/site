import { html, LitElement } from "lit";
import { customElement, state } from "lit/decorators.js";
import { CONSENT_OPEN_EVENT, getConsent, setConsent } from "../analytics/consent.ts";
import { analyticsConfigured } from "../analytics/posthog.ts";
import { LocaleController } from "../i18n/locale.ts";
import { ui } from "../i18n/ui.ts";
import { handleInternalNav, hrefFor } from "../utils/router.ts";

/**
 * Opt-in banner for analytics. It shows only when analytics is configured and the visitor has not decided yet,
 * or when the visitor opens the privacy settings. Both choices have the same weight; nothing loads before "Accept".
 */
@customElement("gi-consent-banner")
export class GiConsentBanner extends LitElement {
  private i18n = new LocaleController(this);
  @state() private open = analyticsConfigured && getConsent() === null;

  createRenderRoot() {
    return this;
  }

  private onOpen = () => {
    this.open = true;
    void this.updateComplete.then(() => this.querySelector<HTMLElement>(".consent-banner")?.focus());
  };

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener(CONSENT_OPEN_EVENT, this.onOpen);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener(CONSENT_OPEN_EVENT, this.onOpen);
  }

  private choose(granted: boolean) {
    setConsent(granted);
    this.open = false;
  }

  render() {
    if (!this.open) return null;
    const t = ui(this.i18n.locale).consent;
    const current = getConsent();
    return html`
      <section class="consent-banner" role="region" aria-labelledby="consent-title" tabindex="-1">
        <div class="container consent-inner">
          <div class="consent-copy">
            <p class="consent-title" id="consent-title">${t.title}</p>
            <p class="consent-text">
              ${t.text}
              <a href=${hrefFor({ kind: "privacy" })} @click=${handleInternalNav}>${t.more}</a>
            </p>
          </div>
          <div class="consent-actions">
            <button type="button" class="button button-ghost" aria-pressed=${current === "denied"} @click=${() => this.choose(false)}>
              ${t.decline}
            </button>
            <button type="button" class="button button-ghost" aria-pressed=${current === "granted"} @click=${() => this.choose(true)}>
              ${t.accept}
            </button>
          </div>
        </div>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "gi-consent-banner": GiConsentBanner;
  }
}
