import { html, LitElement } from "lit";
import { customElement } from "lit/decorators.js";
import { company } from "../data/company.ts";
import { founder, getProfile } from "../data/profile.ts";
import { LocaleController } from "../i18n/locale.ts";
import { ui } from "../i18n/ui.ts";
import { base, handleInternalNav, hrefFor } from "../utils/router.ts";

@customElement("gi-about")
export class GiAbout extends LitElement {
  private i18n = new LocaleController(this);

  createRenderRoot() {
    return this;
  }

  render() {
    const locale = this.i18n.locale;
    const t = ui(locale);
    const a = t.about;
    const profile = getProfile(locale);
    return html`
      <article class="page">
        <header class="page-head">
          <div class="container founder founder-head">
            <figure class="portrait">
              <img src=${`${base}${founder.portrait}`} alt=${t.portraitAlt(founder.name)} width="546" height="746" />
            </figure>
            <div class="founder-copy">
              <p class="eyebrow">${a.eyebrow}</p>
              <h1>${founder.fullName}</h1>
              <p class="founder-role">${profile.role}</p>
              ${profile.intro.map((p) => html`<p>${p}</p>`)}
              <p class="founder-links">
                <a href=${company.links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
                <a href=${company.links.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
              </p>
            </div>
          </div>
        </header>

        <section class="band" aria-label=${a.keyFigures}>
          <dl class="container figures figures-row">
            ${profile.facts.map((f) => html`<div class="figure"><dt>${f.label}</dt><dd>${f.value}</dd></div>`)}
          </dl>
        </section>

        <section class="section" aria-labelledby="career-title">
          <div class="container">
            <header class="section-head">
              <p class="eyebrow">${a.careerEyebrow}</p>
              <h2 id="career-title">${a.careerTitle}</h2>
            </header>
            <ol class="timeline">
              ${profile.career.map(
                (station) => html`
                  <li class="station">
                    <div class="station-meta">
                      <span class="station-period">${station.period}</span>
                      <span class="station-location">${station.location}</span>
                    </div>
                    <div class="station-body">
                      <h3>
                        ${
                          station.url
                            ? html`<a href=${station.url} target="_blank" rel="noopener noreferrer"
                                >${station.organisation}</a
                              >`
                            : station.organisation
                        }
                      </h3>
                      <p class="station-context">${station.context}</p>
                      ${station.positions.map(
                        (pos) => html`
                          <div class="position">
                            <p class="position-head">
                              <span class="position-role">${pos.role}</span>
                              <span class="position-period">${pos.period}</span>
                            </p>
                            <ul>
                              ${pos.points.map((pt) => html`<li>${pt}</li>`)}
                            </ul>
                          </div>
                        `,
                      )}
                      ${
                        station.stack
                          ? html`<ul class="tags">
                              ${station.stack.map((s) => html`<li>${s}</li>`)}
                            </ul>`
                          : ""
                      }
                    </div>
                  </li>
                `,
              )}
            </ol>
          </div>
        </section>

        <section class="section" aria-labelledby="projects-title">
          <div class="container">
            <header class="section-head">
              <p class="eyebrow">${a.projectsEyebrow}</p>
              <h2 id="projects-title">${a.projectsTitle}</h2>
            </header>
            <div class="projects">
              ${profile.projects.map(
                (p) => html`
                  <article class="project">
                    <h3><a href=${p.url} target="_blank" rel="noopener noreferrer">${p.name} ↗</a></h3>
                    <p>${p.text}</p>
                    <ul class="tags">
                      ${p.stack.map((s) => html`<li>${s}</li>`)}
                    </ul>
                  </article>
                `,
              )}
            </div>
          </div>
        </section>

        <section class="section section-alt" aria-labelledby="education-title">
          <div class="container">
            <header class="section-head">
              <p class="eyebrow">${a.educationEyebrow}</p>
              <h2 id="education-title">${a.educationTitle}</h2>
            </header>
            <div class="education">
              ${profile.education.map(
                (e) => html`
                  <article class="education-item">
                    <p class="station-period">${e.period}</p>
                    <h3>${e.degree}</h3>
                    <p class="education-school">${e.school}</p>
                    <p>${e.note}</p>
                  </article>
                `,
              )}
            </div>
            <p class="education-languages"><span class="eyebrow">${a.languages}</span> ${profile.languages}</p>
          </div>
        </section>

        <section class="section cta-band">
          <div class="container cta-inner">
            <h2>${a.ctaTitle}</h2>
            <a class="button" href=${hrefFor({ kind: "contact" })} @click=${handleInternalNav}>${a.ctaButton}</a>
          </div>
        </section>
      </article>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "gi-about": GiAbout;
  }
}
