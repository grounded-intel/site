import type { PostHog } from "posthog-js";
import { pathToRoute } from "../utils/router.ts";
import { CONSENT_CHANGE_EVENT, type ConsentState, getConsent } from "./consent.ts";

const posthogKey = import.meta.env.VITE_POSTHOG_KEY;
const posthogHost = import.meta.env.VITE_POSTHOG_HOST || "https://eu.i.posthog.com";

/** True when a PostHog key was set at build time. Without it the site asks for no consent. */
export const analyticsConfigured = Boolean(posthogKey);

/** Loaded on demand, and only after consent. */
let client: PostHog | null = null;
let loading: Promise<void> | null = null;

/** Starts PostHog if the visitor has accepted, and follows later changes of the choice. */
export function initAnalytics(): void {
  if (!analyticsConfigured) return;
  window.addEventListener(CONSENT_CHANGE_EVENT, (e) => {
    const state = (e as CustomEvent<ConsentState>).detail;
    if (state === "granted") void start();
    else stop();
  });
  if (getConsent() === "granted") void start();
}

function start(): Promise<void> {
  if (client) {
    client.set_config({ disable_persistence: false });
    client.opt_in_capturing();
    return Promise.resolve();
  }
  loading ??= import("posthog-js").then(({ default: posthog }) => {
    posthog.init(posthogKey as string, {
      api_host: posthogHost,
      autocapture: true,
      capture_pageview: "history_change",
      capture_pageleave: true,
      persistence: "localStorage+cookie",
      person_profiles: "identified_only",
      disable_session_recording: true,
    });
    client = posthog;
  });
  return loading;
}

/** Withdrawal: stop sending and remove everything PostHog stored in the browser. */
function stop(): void {
  if (client) {
    client.opt_out_capturing();
    // Without this, PostHog writes its state again when the page unloads.
    client.set_config({ disable_persistence: true });
  }
  removePosthogStorage();
}

export function removePosthogStorage(): void {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith("ph_") || key.startsWith("__ph_")) localStorage.removeItem(key);
    }
  } catch {
    // Storage not available.
  }
  for (const part of document.cookie.split(";")) {
    const name = part.split("=")[0]?.trim();
    if (!name?.startsWith("ph_") && !name?.startsWith("__ph_")) continue;
    // PostHog sets its cookie on the site's domain; clear both host and domain variants.
    document.cookie = `${name}=; Max-Age=0; path=/`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=.${location.hostname.replace(/^www\./, "")}`;
  }
}

function capture(event: string, props: Record<string, unknown>): void {
  client?.capture(event, { ...props, from_route: pathToRoute(window.location.pathname).kind });
}

export function captureNavClicked(target: string, area: "header" | "footer" | "content"): void {
  capture("nav_clicked", { target, area });
}

export function captureOutboundLinkClicked(url: URL): void {
  if (url.origin === window.location.origin) return;
  capture("outbound_link_clicked", {
    link_host: url.host,
    link_kind: url.protocol === "mailto:" ? "mail" : url.hostname.includes("linkedin") ? "social" : "other",
  });
}

/** Records only the outcome and the selected topic. Never the content of the form. */
export function captureContactSubmitted(outcome: "success" | "error", topic: string): void {
  capture("contact_form_submitted", { outcome, topic });
}
