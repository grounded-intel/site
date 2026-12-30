import { html, LitElement } from "lit";
import { customElement } from "lit/decorators.js";
import { captureNavClicked } from "../analytics/posthog.ts";
import { founder, getProfile } from "../data/profile.ts";
import { getServices } from "../data/services.ts";
import { LocaleController } from "../i18n/locale.ts";
import { ui } from "../i18n/ui.ts";
import { base, handleInternalNav, hrefFor } from "../utils/router.ts";
import "../components/gi-company-band.ts";
import "../components/gi-contact-details.ts";
import "../components/gi-contact-form.ts";

@customElement("gi-home")
export class GiHome extends LitElement {
  private i18n = new LocaleController(this);

  createRenderRoot() {
    return this;
  }

  private nav(target: string) {
    return (e: MouseEvent) => {
      captureNavClicked(target, "content");
      handleInternalNav(e);
    };
  }

  render() {
    const locale = this.i18n.locale;
    const t = ui(locale);
    const h = t.home;
    const profile = getProfile(locale);
    return html`
      <section class="hero">
        <div class="container hero-grid">
          <div class="hero-copy">
            <p class="eyebrow">${h.eyebrow}</p>
            <h1>${h.titleBefore}<span class="text-gradient">${h.titleHighlight}</span>${h.titleAfter}</h1>
            <p class="lead">${h.lead}</p>
            <div class="hero-actions">
              <a class="button" href=${hrefFor({ kind: "contact" })} @click=${this.nav("hero-contact")}
                >${h.ctaPrimary}</a
              >
              <a
                class="button button-ghost"
                href=${hrefFor({ kind: "home" }, "services")}
                @click=${this.nav("hero-services")}
                >${h.ctaSecondary}</a
              >
            </div>
          </div>
          <dl class="figures" aria-label=${h.factsLabel}>
            ${h.facts.map((f) => html`<div class="figure"><dt>${f.label}</dt><dd>${f.value}</dd></div>`)}
          </dl>
        </div>
        <div class="container credentials-wrap">
          <p class="eyebrow credentials-label">${h.credentialsLabel} · ${founder.fullName}</p>
          <ul class="credentials" aria-label=${`${h.credentialsLabel}: ${founder.fullName}`}>
            ${h.credentials.map(
              (c) => html`
                <li class="credential">
                  <p class="credential-kicker">${c.kicker}</p>
                  <p class="credential-title">${c.title}</p>
                  <p class="credential-school">${c.school}</p>
                  <ul class="credential-tags">
                    ${c.tags.map((tag) => html`<li>${tag}</li>`)}
                  </ul>
                </li>
              `,
            )}
          </ul>
        </div>
      </section>

      <gi-company-band></gi-company-band>

      <section class="section" id="services" aria-labelledby="services-title">
        <div class="container">
          <header class="section-head">
            <p class="eyebrow">${h.servicesEyebrow}</p>
            <h2 id="services-title">${h.servicesTitle}</h2>
          </header>
          <ul class="service-list">
            ${getServices(locale).map(
              (s) => html`
                <li class="service" id=${`service-${s.slug}`}>
                  <h3 class="service-title">${s.title}</h3>
                  <div class="service-body">
                    <p class="service-summary">${s.summary}</p>
                    <p class="service-label">${h.topics}</p>
                    <ul class="spec-list">
                      ${s.topics.map((d) => html`<li>${d}</li>`)}
                    </ul>
                  </div>
                  ${
                    s.technologies.length
                      ? html`<div class="service-stack">
                          <p class="service-label">${h.technologies}</p>
                          <ul class="tags">
                            ${s.technologies.map((x) => html`<li>${x}</li>`)}
                          </ul>
                        </div>`
                      : null
                  }
                </li>
              `,
            )}
          </ul>
        </div>
      </section>

      <section class="section section-alt" aria-labelledby="approach-title">
        <div class="container">
          <header class="section-head">
            <p class="eyebrow">${h.approachEyebrow}</p>
            <h2 id="approach-title">${h.approachTitle}</h2>
          </header>
          <div class="principles">
            ${h.principles.map(
              (p) => html`
                <article class="principle">
                  <h3>${p.title}</h3>
                  <p>${p.text}</p>
                </article>
              `,
            )}
          </div>
        </div>
      </section>

      <section class="section" aria-labelledby="founder-title">
        <div class="container founder">
          <figure class="portrait">
            <img
              src=${`${base}${founder.portrait}`}
              alt=${t.portraitAlt(founder.name)}
              width="546"
              height="746"
              loading="lazy"
            />
          </figure>
          <div class="founder-copy">
            <p class="eyebrow">${h.founderEyebrow}</p>
            <h2 id="founder-title">${founder.name}</h2>
            <p class="founder-role">${profile.role}</p>
            <p>${profile.intro[0]}</p>
            <p>${profile.intro[1]}</p>
            <a class="link-arrow" href=${hrefFor({ kind: "about" })} @click=${this.nav("founder-profile")}
              >${h.founderLink} <span aria-hidden="true">→</span></a
            >
          </div>
        </div>
      </section>

      <section class="section section-contact" id="contact" aria-labelledby="contact-title">
        <div class="container contact-grid">
          <div>
            <p class="eyebrow">${h.contactEyebrow}</p>
            <h2 id="contact-title">${h.contactTitle}</h2>
            <p class="lead">${h.contactLead}</p>
            <gi-contact-details></gi-contact-details>
          </div>
          <gi-contact-form></gi-contact-form>
        </div>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "gi-home": GiHome;
  }
}
