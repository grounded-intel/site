import { html, LitElement, type TemplateResult } from "lit";
import { customElement, property } from "lit/decorators.js";
import { company, legalName, postalAddressLines } from "../data/company.ts";
import { type Locale, LocaleController } from "../i18n/locale.ts";
import { ui } from "../i18n/ui.ts";
import { encodingFor, relayConfigFromEnv } from "../utils/contact.ts";
import { handleInternalNav, hrefFor } from "../utils/router.ts";

function relayHost(): string {
  const { endpoint } = relayConfigFromEnv(import.meta.env);
  if (encodingFor(endpoint) === "text") return "Google Apps Script (Google)";
  try {
    const host = new URL(endpoint).host;
    if (host === "api.web3forms.com") return "Web3Forms (api.web3forms.com)";
    return host;
  } catch {
    return "—";
  }
}

const ext = (href: string, label: string) =>
  html`<a href=${href} target="_blank" rel="noopener noreferrer">${label}</a>`;
const mail = () => html`<a href=${`mailto:${company.email}`}>${company.email}</a>`;

interface LegalText {
  imprintTitle: string;
  imprintLead: string;
  rows: [string, TemplateResult | string][];
  imprintProse: TemplateResult;
  privacyTitle: string;
  privacyLead: string;
  privacyProse: TemplateResult;
}

function legalText(locale: Locale): LegalText {
  const pending = (v: string | null) => v ?? html`<span class="pending">${ui(locale).legal.pending}</span>`;
  const address = html`${postalAddressLines().map((l) => html`${l}<br />`)}`;
  const imprintLink = (label: string) =>
    html`<a href=${hrefFor({ kind: "imprint" })} @click=${handleInternalNav}>${label}</a>`;
  const relay = html`<strong>${relayHost()}</strong>`;

  if (locale === "de") {
    return {
      imprintTitle: "Impressum",
      imprintLead: "Offenlegung gemäß § 5 ECG, § 14 UGB und § 25 MedienG.",
      rows: [
        ["Firma", legalName()],
        ["Inhaber", company.owner],
        ["Firmensitz", address],
        ["E-Mail", mail()],
        ["Rechtsform", company.legalForm ? "Eingetragenes Einzelunternehmen (e.U.)" : pending(null)],
        ["Firmenbuchnummer", pending(company.companyRegisterNumber)],
        ["Firmenbuchgericht", company.companyRegisterCourt],
        ["UID-Nummer", pending(company.vatId)],
        ["Unternehmensgegenstand", "IT-Beratung und IT-Dienstleistungen"],
        ["Gewerbe", company.trade],
        ["Gewerbebehörde", company.supervisoryAuthority],
        ["Kammer", company.chamber],
        [
          "Berufsrecht",
          html`Gewerbeordnung (GewO), abrufbar unter ${ext("https://www.ris.bka.gv.at", "www.ris.bka.gv.at")}`,
        ],
      ],
      imprintProse: html`
        <h2>Haftung für Inhalte und Links</h2>
        <p>
          Wir erstellen die Inhalte dieser Website mit Sorgfalt, übernehmen aber keine Gewähr für Vollständigkeit,
          Richtigkeit und Aktualität. Für Inhalte externer Websites, auf die wir verlinken, sind deren Betreiber
          verantwortlich.
        </p>
      `,
      privacyTitle: "Datenschutzerklärung",
      privacyLead: "Stand: Dezember 2026",
      privacyProse: html`
        <h2>Verantwortlicher</h2>
        <p>${legalName()}, ${postalAddressLines().join(", ")}, E-Mail ${mail()}. Weitere Angaben im ${imprintLink("Impressum")}.</p>
        <h2>Hosting</h2>
        <p>
          Diese Website wird über GitHub Pages (GitHub, Inc.) bereitgestellt. Beim Aufruf einer Seite verarbeitet der
          Server technische Daten wie Ihre IP-Adresse, den Zeitpunkt und die aufgerufene Seite. Das ist für die
          Auslieferung und Sicherheit der Website erforderlich (Art. 6 Abs. 1 lit. f DSGVO). Schriften werden von
          dieser Website geladen, nicht von Dritten.
        </p>
        <h2>Kontaktformular und E-Mail</h2>
        <p>
          Wenn Sie das Kontaktformular verwenden, verarbeiten wir Name, E-Mail-Adresse, Unternehmen (optional), Thema
          und Nachricht, um Ihre Anfrage zu beantworten (Art. 6 Abs. 1 lit. b und a DSGVO). Das Formular übermittelt
          diese Daten über den Dienst ${relay}, der sie per E-Mail an ${company.email} weiterleitet. Wir speichern
          Anfragen so lange, wie es für die Beantwortung nötig ist, und bei einem Vertragsabschluss für die
          gesetzlichen Aufbewahrungsfristen. Sie können Ihre Einwilligung jederzeit per E-Mail widerrufen; die
          Rechtmäßigkeit der bisherigen Verarbeitung bleibt davon unberührt.
        </p>
        <h2>Reichweitenmessung (PostHog)</h2>
        <p>
          Nur wenn Sie zustimmen, verwenden wir PostHog, um zu verstehen, wie die Website genutzt wird. Ohne Ihre
          Einwilligung wird PostHog nicht geladen und es werden keine Daten erfasst.
        </p>
        <p>
          Nach Ihrer Einwilligung erfasst PostHog besuchte Seiten, Klicks, die verweisende Seite, Browser- und
          Gerätetyp sowie den ungefähren Standort, der aus Ihrer IP-Adresse abgeleitet wird. PostHog speichert eine
          zufällige, anonyme Kennung in einem Cookie (ph_…_posthog) und im lokalen Speicher Ihres Browsers, damit
          wiederkehrende Besuche erkannt werden; das Cookie gilt höchstens ein Jahr. Vom Kontaktformular erfassen wir
          nur, dass es gesendet wurde, und das Thema, nie den Inhalt.
        </p>
        <p>
          Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 165 Abs. 3 TKG 2021). Auftragsverarbeiter
          ist PostHog Inc.; die Daten werden in der EU-Cloud von PostHog (Frankfurt) gespeichert. Sie können Ihre
          Einwilligung jederzeit unter „Datenschutzeinstellungen“ am Ende jeder Seite widerrufen. Dann wird die Messung
          beendet und die Kennung aus Ihrem Browser gelöscht. Die Rechtmäßigkeit der bisherigen Verarbeitung bleibt
          davon unberührt.
        </p>
        <h2>Gespeicherte Einstellungen</h2>
        <p>
          Die Sprache der Website richtet sich nach Ihrer Browsersprache. Wenn Sie die Sprache selbst umschalten,
          speichern wir diese Wahl im lokalen Speicher Ihres Browsers. Ebenso speichern wir dort Ihre Entscheidung zur
          Reichweitenmessung, damit wir nicht bei jedem Besuch erneut fragen. Beides wird nicht übertragen.
        </p>
        <h2>Ihre Rechte</h2>
        <p>
          Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung,
          Datenübertragbarkeit und Widerspruch. Schreiben Sie dazu an ${company.email}. Sie können sich auch bei der
          Österreichischen Datenschutzbehörde beschweren (Barichgasse 40–42, 1030 Wien,
          ${ext("https://www.dsb.gv.at", "www.dsb.gv.at")}).
        </p>
      `,
    };
  }

  return {
    imprintTitle: "Imprint",
    imprintLead: "Information according to § 5 ECG, § 14 UGB and § 25 MedienG (Austria).",
    rows: [
      ["Company name", legalName()],
      ["Owner", company.owner],
      ["Registered office", address],
      ["E-mail", mail()],
      ["Legal form", company.legalForm ? "Registered sole proprietorship (e.U.)" : pending(null)],
      ["Company register number", pending(company.companyRegisterNumber)],
      ["Company register court", company.companyRegisterCourt],
      ["VAT ID (UID)", pending(company.vatId)],
      ["Business purpose", "IT consulting and IT services"],
      ["Trade licence", company.trade],
      ["Trade authority", company.supervisoryAuthority],
      ["Chamber", company.chamber],
      [
        "Professional law",
        html`Gewerbeordnung (GewO), available at ${ext("https://www.ris.bka.gv.at", "www.ris.bka.gv.at")}`,
      ],
    ],
    imprintProse: html`
      <h2>Liability for content and links</h2>
      <p>
        We prepare the content of this website with care, but we cannot guarantee that it is complete, correct and
        current. The operators of external websites that we link to are responsible for their content.
      </p>
    `,
    privacyTitle: "Privacy notice",
    privacyLead: "Last updated: December 2026",
    privacyProse: html`
      <h2>Controller</h2>
      <p>${legalName()}, ${postalAddressLines().join(", ")}, e-mail ${mail()}. More details are in the ${imprintLink("imprint")}.</p>
      <h2>Hosting</h2>
      <p>
        GitHub Pages (GitHub, Inc.) hosts this website. When you open a page, the server processes technical data such
        as your IP address, the time and the requested page. This is necessary to deliver the website and to keep it
        secure (Art. 6(1)(f) GDPR). Fonts are delivered from this website; we do not load fonts from third parties.
      </p>
      <h2>Contact form and e-mail</h2>
      <p>
        When you use the contact form, we process your name, e-mail address, company (optional), topic and message to
        answer your enquiry (Art. 6(1)(b) and (a) GDPR). The form sends these data through the service ${relay}, which
        forwards them by e-mail to ${company.email}. We keep enquiries for as long as needed to answer them and for
        statutory retention periods if a contract follows. You can withdraw your consent at any time by e-mail; this
        does not affect earlier processing.
      </p>
      <h2>Audience measurement (PostHog)</h2>
      <p>
        Only if you agree, we use PostHog to understand how visitors use the site. Without your consent, PostHog is not
        loaded and no data are collected.
      </p>
      <p>
        After your consent, PostHog records the pages you visit, clicks, the referring page, browser and device type,
        and an approximate location derived from your IP address. PostHog stores a random, anonymous ID in a cookie
        (ph_…_posthog) and in your browser's local storage, so that returning visits are recognised; the cookie lasts
        at most one year. From the contact form we record only that it was sent and the topic, never its content.
      </p>
      <p>
        Legal basis: your consent (Art. 6(1)(a) GDPR, § 165(3) Austrian Telecommunications Act 2021). PostHog Inc.
        processes the data on our behalf and stores them in its EU cloud (Frankfurt). You can withdraw your consent at
        any time under "Privacy settings" at the bottom of each page. Measurement then stops and the ID is removed from
        your browser. This does not affect earlier processing.
      </p>
      <h2>Stored settings</h2>
      <p>
        The website uses your browser language. If you change the language yourself, we store this choice in your
        browser's local storage. We also store your choice about audience measurement there, so we do not ask on every
        visit. Neither is transmitted.
      </p>
      <h2>Your rights</h2>
      <p>
        You have the right to access, rectification, erasure, restriction of processing, data portability and to object
        to processing. To use these rights, write to ${company.email}. You can also lodge a complaint with the Austrian
        Data Protection Authority (Datenschutzbehörde, Barichgasse 40–42, 1030 Wien,
        ${ext("https://www.dsb.gv.at", "www.dsb.gv.at")}).
      </p>
    `,
  };
}

/** Imprint (Impressum) and privacy notice. */
@customElement("gi-legal")
export class GiLegal extends LitElement {
  @property() kind: "imprint" | "privacy" = "imprint";
  private i18n = new LocaleController(this);

  createRenderRoot() {
    return this;
  }

  render() {
    const locale = this.i18n.locale;
    const t = legalText(locale);
    const eyebrow = ui(locale).legal.eyebrow;
    const body =
      this.kind === "imprint"
        ? html`
            <h1>${t.imprintTitle}</h1>
            <p class="lead">${t.imprintLead}</p>
            <dl class="legal-list">
              ${t.rows.map(([label, value]) => html`<div><dt>${label}</dt><dd>${value}</dd></div>`)}
            </dl>
            <section class="prose">${t.imprintProse}</section>
          `
        : html`
            <h1>${t.privacyTitle}</h1>
            <p class="lead">${t.privacyLead}</p>
            <section class="prose">${t.privacyProse}</section>
          `;
    return html`
      <article class="page page-legal">
        <div class="container container-narrow">
          <p class="eyebrow">${eyebrow}</p>
          ${body}
        </div>
      </article>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "gi-legal": GiLegal;
  }
}
