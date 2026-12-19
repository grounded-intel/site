import { html, LitElement, svg } from "lit";
import { customElement, property } from "lit/decorators.js";

let instance = 0;

/** "GI" monogram. Same drawing as public/logo.svg; the gradient id is unique per instance. */
@customElement("gi-logo")
export class GiLogo extends LitElement {
  @property({ type: Number }) size = 36;
  @property({ type: Boolean }) wordmark = false;

  private gradientId = `gi-grad-${++instance}`;

  createRenderRoot() {
    return this;
  }

  render() {
    const g = `url(#${this.gradientId})`;
    return html`
      <span class="logo">
        <svg class="logo-mark" viewBox="0 0 64 64" width=${this.size} height=${this.size} aria-hidden="true">
          ${svg`
            <defs>
              <linearGradient id=${this.gradientId} x1="0" y1="64" x2="64" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0" stop-color="#5b6fb3" />
                <stop offset="0.5" stop-color="#735bb3" />
                <stop offset="1" stop-color="#9f5bb3" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" fill="#0b0b14" />
            <rect x="1" y="1" width="62" height="62" fill="none" stroke=${g} stroke-width="2" />
            <path d="M34.49 23.51A12 12 0 1 0 38 32H29" fill="none" stroke=${g} stroke-width="5" stroke-linecap="square" />
            <path d="M50 20V44" stroke=${g} stroke-width="5" stroke-linecap="square" />
          `}
        </svg>
        ${
          this.wordmark
            ? html`<span class="logo-word"><span>Grounded</span><span>Intelligence</span></span>`
            : html`<span class="visually-hidden">Grounded Intelligence</span>`
        }
      </span>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "gi-logo": GiLogo;
  }
}
