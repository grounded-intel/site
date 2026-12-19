import { html, LitElement, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { captureContactSubmitted } from "../analytics/posthog.ts";
import { company } from "../data/company.ts";
import { getServices } from "../data/services.ts";
import { LocaleController } from "../i18n/locale.ts";
import { ui } from "../i18n/ui.ts";
import {
  type ContactErrorCode,
  type ContactErrors,
  type ContactInput,
  emptyContactInput,
  MESSAGE_MAX,
  MESSAGE_MIN,
  mailtoFallback,
  relayConfigFromEnv,
  submitContact,
  validateContact,
} from "../utils/contact.ts";
import { handleInternalNav, hrefFor } from "../utils/router.ts";

type Status = "idle" | "sending" | "sent" | "failed";

let formCount = 0;

@customElement("gi-contact-form")
export class GiContactForm extends LitElement {
  /** Pre-selects a service slug, e.g. on a service page. */
  @property() topic = "";

  @state() private input: ContactInput = emptyContactInput();
  @state() private errors: ContactErrors = {};
  @state() private status: Status = "idle";
  @state() private touched = false;

  private i18n = new LocaleController(this);
  private uid = `cf${++formCount}`;
  private relay = relayConfigFromEnv(import.meta.env);

  createRenderRoot() {
    return this;
  }

  willUpdate(changed: Map<string, unknown>) {
    if (changed.has("topic") && this.topic && !this.input.topic) {
      this.input = { ...this.input, topic: this.topic };
    }
  }

  private set<K extends keyof ContactInput>(key: K, value: ContactInput[K]) {
    this.input = { ...this.input, [key]: value };
    if (this.touched) this.errors = validateContact(this.input);
  }

  private async onSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (this.status === "sending") return;
    this.touched = true;
    this.errors = validateContact(this.input);
    const first = Object.keys(this.errors)[0];
    if (first) {
      this.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    this.status = "sending";
    const result = await submitContact(this.input, this.relay, fetch, this.i18n.locale);
    this.status = result.ok ? "sent" : "failed";
    captureContactSubmitted(result.ok ? "success" : "error", this.input.topic || "general");
  }

  private reset() {
    this.input = emptyContactInput();
    this.errors = {};
    this.touched = false;
    this.status = "idle";
  }

  private fieldId(name: string) {
    return `${this.uid}-${name}`;
  }

  private errorText(name: keyof ContactInput, code: ContactErrorCode): string {
    const e = ui(this.i18n.locale).form.errors;
    switch (name) {
      case "name":
        return e.name;
      case "email":
        return e.email;
      case "message":
        return code === "tooLong" ? e.messageLong(MESSAGE_MAX) : e.messageShort(MESSAGE_MIN);
      default:
        return e.consent;
    }
  }

  private error(name: keyof ContactInput) {
    const code = this.errors[name];
    return code
      ? html`<p class="field-error" id=${this.fieldId(`${name}-error`)}>${this.errorText(name, code)}</p>`
      : nothing;
  }

  private describedBy(name: keyof ContactInput) {
    return this.errors[name] ? this.fieldId(`${name}-error`) : nothing;
  }

  render() {
    const locale = this.i18n.locale;
    const t = ui(locale).form;
    if (this.status === "sent") {
      return html`
        <div class="form-result" role="status">
          <p class="eyebrow">${t.sentEyebrow}</p>
          <h3>${t.thanks(this.input.name.trim().split(" ")[0])}</h3>
          <p>${t.receivedBefore} <strong>${this.input.email}</strong>${t.receivedAfter}</p>
          <button class="button button-ghost" type="button" @click=${this.reset}>${t.another}</button>
        </div>
      `;
    }
    const i = this.input;
    const sending = this.status === "sending";
    return html`
      <form class="contact-form ph-no-capture" novalidate @submit=${this.onSubmit}>
        <div class="field-row">
          <div class="field ${this.errors.name ? "has-error" : ""}">
            <label for=${this.fieldId("name")}>${t.name}</label>
            <input
              id=${this.fieldId("name")}
              name="name"
              autocomplete="name"
              required
              .value=${i.name}
              aria-invalid=${this.errors.name ? "true" : "false"}
              aria-describedby=${this.describedBy("name")}
              @input=${(e: InputEvent) => this.set("name", (e.target as HTMLInputElement).value)}
            />
            ${this.error("name")}
          </div>
          <div class="field ${this.errors.email ? "has-error" : ""}">
            <label for=${this.fieldId("email")}>${t.email}</label>
            <input
              id=${this.fieldId("email")}
              name="email"
              type="email"
              autocomplete="email"
              required
              .value=${i.email}
              aria-invalid=${this.errors.email ? "true" : "false"}
              aria-describedby=${this.describedBy("email")}
              @input=${(e: InputEvent) => this.set("email", (e.target as HTMLInputElement).value)}
            />
            ${this.error("email")}
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <label for=${this.fieldId("company")}>${t.company} <span class="optional">${t.optional}</span></label>
            <input
              id=${this.fieldId("company")}
              name="company"
              autocomplete="organization"
              .value=${i.company}
              @input=${(e: InputEvent) => this.set("company", (e.target as HTMLInputElement).value)}
            />
          </div>
          <div class="field">
            <label for=${this.fieldId("topic")}>${t.topic}</label>
            <select
              id=${this.fieldId("topic")}
              name="topic"
              @change=${(e: Event) => this.set("topic", (e.target as HTMLSelectElement).value)}
            >
              <option value="" ?selected=${!i.topic}>${t.general}</option>
              ${getServices(locale).map(
                (s) => html`<option value=${s.slug} ?selected=${i.topic === s.slug}>${s.title}</option>`,
              )}
            </select>
          </div>
        </div>
        <div class="field ${this.errors.message ? "has-error" : ""}">
          <label for=${this.fieldId("message")}>${t.message}</label>
          <textarea
            id=${this.fieldId("message")}
            name="message"
            rows="6"
            maxlength=${MESSAGE_MAX}
            required
            .value=${i.message}
            aria-invalid=${this.errors.message ? "true" : "false"}
            aria-describedby=${this.describedBy("message")}
            @input=${(e: InputEvent) => this.set("message", (e.target as HTMLTextAreaElement).value)}
          ></textarea>
          ${this.error("message")}
        </div>
        <div class="field-honeypot" aria-hidden="true">
          <label for=${this.fieldId("website")}>Website</label>
          <input
            id=${this.fieldId("website")}
            name="website"
            tabindex="-1"
            autocomplete="off"
            .value=${i.website}
            @input=${(e: InputEvent) => this.set("website", (e.target as HTMLInputElement).value)}
          />
        </div>
        <div class="field field-check ${this.errors.consent ? "has-error" : ""}">
          <input
            id=${this.fieldId("consent")}
            name="consent"
            type="checkbox"
            .checked=${i.consent}
            aria-invalid=${this.errors.consent ? "true" : "false"}
            aria-describedby=${this.describedBy("consent")}
            @change=${(e: Event) => this.set("consent", (e.target as HTMLInputElement).checked)}
          />
          <label for=${this.fieldId("consent")}>
            ${t.consentBefore(company.name)}<a href=${hrefFor({ kind: "privacy" })} @click=${handleInternalNav}
              >${t.consentLink}</a
            >${t.consentAfter}
          </label>
          ${this.error("consent")}
        </div>
        ${
          this.status === "failed"
            ? html`<p class="form-alert" role="alert">
                ${t.failed} <a href=${mailtoFallback(i)}>${company.email}</a>.
              </p>`
            : nothing
        }
        <div class="form-actions">
          <button class="button" type="submit" ?disabled=${sending}>${sending ? t.sending : t.send}</button>
          <span class="form-note">${t.directly} <a href=${`mailto:${company.email}`}>${company.email}</a></span>
        </div>
      </form>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "gi-contact-form": GiContactForm;
  }
}
