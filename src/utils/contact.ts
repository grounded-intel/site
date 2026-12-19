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

/**
 * How the body is sent. "form" and "text" are "simple" CORS requests: the browser sends them
 * without a preflight (OPTIONS) request first.
 * - form: URL-encoded fields. For FormSubmit, whose preflight answer can take many seconds.
 * - text: JSON as text/plain. For Google Apps Script, which cannot answer preflight requests.
 * - json: JSON as application/json. For Web3Forms, Formspree and others.
 */
export type RelayEncoding = "json" | "text" | "form";

export interface RelayConfig {
  endpoint: string;
  accessKey?: string;
  encoding?: RelayEncoding;
  /** Give up after this time, so the button never stays at "Sending…". Default 45 s. */
  timeoutMs?: number;
}

export type SubmitResult = { ok: true; spam?: boolean } | { ok: false; error: string };

/** Web3Forms: free, sends to the address the access key was created for (office@). */
export const DEFAULT_ENDPOINT = "https://api.web3forms.com/submit";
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
    encoding: encodingFor(endpoint),
  } satisfies RelayConfig;
}

export function encodingFor(endpoint: string): RelayEncoding {
  let host = "";
  try {
    host = new URL(endpoint).hostname;
  } catch {
    return "json";
  }
  if (host === "script.google.com") return "text";
  if (host === "formsubmit.co") return "form";
  return "json";
}

export const DEFAULT_TIMEOUT_MS = 45_000;

const CONTENT_TYPE: Record<RelayEncoding, string> = {
  json: "application/json",
  text: "text/plain;charset=utf-8",
  form: "application/x-www-form-urlencoded;charset=utf-8",
};

function encodeBody(payload: Record<string, string>, encoding: RelayEncoding): string {
  return encoding === "form" ? new URLSearchParams(payload).toString() : JSON.stringify(payload);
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
 * Builds the body for the relay. Web3Forms reads `access_key`, `subject`, `replyto` and `from_name`.
 * FormSubmit gets its own `_` fields instead; every other field appears in the e-mail.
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
  };
  if (encodingFor(config.endpoint) === "form") {
    Object.assign(payload, { _subject: subject, _replyto: email, _template: "table", _captcha: "false" });
  } else {
    Object.assign(payload, { subject, replyto: email, from_name: `${company.name} website` });
  }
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
  const encoding = config.encoding ?? "json";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  try {
    const res = await fetchImpl(config.endpoint, {
      method: "POST",
      headers: { "Content-Type": CONTENT_TYPE[encoding], Accept: "application/json" },
      body: encodeBody(buildRelayPayload(input, config, locale), encoding),
      signal: controller.signal,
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
    return {
      ok: false,
      error: controller.signal.aborted ? "The relay did not answer in time." : "The network request failed.",
    };
  } finally {
    clearTimeout(timer);
  }
}

/** mailto: link that the form offers when the relay fails. */
export function mailtoFallback(input: Pick<ContactInput, "topic" | "message">): string {
  const subject = encodeURIComponent(input.topic.trim() ? topicTitle(input.topic) : "Enquiry");
  const body = encodeURIComponent(input.message.trim());
  return `mailto:${company.email}?subject=${subject}${body ? `&body=${body}` : ""}`;
}
