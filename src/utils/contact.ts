import { company } from "../data/company.ts";
import { getServiceBySlug } from "../data/services.ts";
import type { Locale } from "../i18n/locale.ts";

export interface ContactInput {
  name: string;
  email: string;
  company: string;
  /** Service slug, or "" for a general enquiry. */
  topic: string;
  message: string;
  consent: boolean;
  /** Honeypot. People do not see this field; bots fill it. */
  website: string;
}

export type ContactErrorCode = "required" | "invalid" | "tooShort" | "tooLong";
export type ContactErrors = Partial<Record<keyof ContactInput, ContactErrorCode>>;

export interface RelayConfig {
  endpoint: string;
  accessKey?: string;
  /**
   * Send the JSON as text/plain. This is a "simple" CORS request without a preflight, which
   * Google Apps Script web apps need because they cannot answer OPTIONS requests.
   */
  simpleRequest?: boolean;
}

export type SubmitResult = { ok: true; spam?: boolean } | { ok: false; error: string };

export const DEFAULT_ENDPOINT = `https://formsubmit.co/ajax/${company.email}`;
export const MESSAGE_MIN = 20;
export const MESSAGE_MAX = 5000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function emptyContactInput(): ContactInput {
  return { name: "", email: "", company: "", topic: "", message: "", consent: false, website: "" };
}

export function relayConfigFromEnv(env: Pick<ImportMetaEnv, "VITE_CONTACT_ENDPOINT" | "VITE_CONTACT_ACCESS_KEY">) {
  const endpoint = env.VITE_CONTACT_ENDPOINT?.trim() || DEFAULT_ENDPOINT;
  return {
    endpoint,
    accessKey: env.VITE_CONTACT_ACCESS_KEY?.trim() || undefined,
    simpleRequest: isAppsScript(endpoint),
  } satisfies RelayConfig;
}

export function isAppsScript(endpoint: string): boolean {
  try {
    return new URL(endpoint).hostname === "script.google.com";
  } catch {
    return false;
  }
}

/** Returns an error code per invalid field. The form maps the codes to text in the visitor's language. */
export function validateContact(input: ContactInput): ContactErrors {
  const errors: ContactErrors = {};
  if (input.name.trim().length < 2) errors.name = "required";
  const email = input.email.trim();
  if (!email) errors.email = "required";
  else if (!EMAIL_PATTERN.test(email)) errors.email = "invalid";
  const message = input.message.trim();
  if (!message) errors.message = "required";
  else if (message.length < MESSAGE_MIN) errors.message = "tooShort";
  else if (message.length > MESSAGE_MAX) errors.message = "tooLong";
  if (!input.consent) errors.consent = "required";
  return errors;
}

/** English topic name for the e-mail to the office. */
export function topicTitle(topic: string): string {
  if (!topic.trim()) return "General enquiry";
  return getServiceBySlug(topic)?.title ?? topic.trim();
}

/**
 * Builds the JSON body for the relay. The field names work with FormSubmit (`_subject`, `_replyto`,
 * `_template`), Web3Forms (`access_key`, `subject`, `replyto`, `from_name`) and Formspree (`_replyto`).
 */
export function buildRelayPayload(
  input: ContactInput,
  config: RelayConfig,
  locale: Locale = "en",
): Record<string, string> {
  const name = input.name.trim();
  const email = input.email.trim();
  const topic = topicTitle(input.topic);
  const subject = `[${company.domain}] ${topic}: ${name}`;
  const payload: Record<string, string> = {
    name,
    email,
    company: input.company.trim() || "—",
    topic,
    language: locale === "de" ? "Deutsch" : "English",
    message: input.message.trim(),
    subject,
    _subject: subject,
    replyto: email,
    _replyto: email,
    from_name: `${company.name} website`,
    _template: "table",
    _captcha: "false",
  };
  if (config.accessKey) payload.access_key = config.accessKey;
  return payload;
}

function responseSignalsFailure(body: unknown): boolean {
  if (!body || typeof body !== "object") return false;
  const { success, ok } = body as { success?: unknown; ok?: unknown };
  return success === false || success === "false" || ok === false;
}

/** Sends the message to the relay. Returns a result, never throws. */
export async function submitContact(
  input: ContactInput,
  config: RelayConfig,
  fetchImpl: typeof fetch = fetch,
  locale: Locale = "en",
): Promise<SubmitResult> {
  if (input.website.trim()) return { ok: true, spam: true };
  if (Object.keys(validateContact(input)).length > 0) return { ok: false, error: "The form has errors." };
  try {
    const res = await fetchImpl(config.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": config.simpleRequest ? "text/plain;charset=utf-8" : "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(buildRelayPayload(input, config, locale)),
    });
    let body: unknown = null;
    try {
      body = await res.json();
    } catch {
      // Some relays answer without JSON. The status code is enough then.
    }
    if (!res.ok || responseSignalsFailure(body)) {
      return { ok: false, error: `The relay answered with status ${res.status}.` };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "The network request failed." };
  }
}

/** mailto: link that the form offers when the relay fails. */
export function mailtoFallback(input: Pick<ContactInput, "topic" | "message">): string {
  const subject = encodeURIComponent(input.topic.trim() ? topicTitle(input.topic) : "Enquiry");
  const body = encodeURIComponent(input.message.trim());
  return `mailto:${company.email}?subject=${subject}${body ? `&body=${body}` : ""}`;
}
