/**
 * Runs relay/apps-script/Code.gs in a Node VM with stubs for the Google services it uses.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createContext, runInContext } from "node:vm";
import { beforeEach, describe, expect, it, vi } from "vitest";

const code = readFileSync(resolve(__dirname, "../relay/apps-script/Code.gs"), "utf8");

interface Relay {
  doPost(e: unknown): { body: string };
  doGet(): { body: string };
}

let sendEmail: ReturnType<typeof vi.fn>;
let cache: Map<string, string>;
let properties: Record<string, string>;
let relay: Relay;

function load(): Relay {
  const context = createContext({
    MailApp: { sendEmail },
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput: (body: string) => ({
        body,
        setMimeType() {
          return this;
        },
      }),
    },
    CacheService: {
      getScriptCache: () => ({
        get: (k: string) => cache.get(k) ?? null,
        put: (k: string, v: string) => cache.set(k, v),
      }),
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k: string) => properties[k] ?? null }) },
  });
  runInContext(code, context);
  return context as unknown as Relay;
}

function post(data: Record<string, unknown>) {
  return JSON.parse(relay.doPost({ postData: { contents: JSON.stringify(data) } }).body);
}

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  company: "Analytical Engines Ltd",
  topic: "Systems design & architecture",
  language: "English",
  message: "We need help with an event-driven platform for our payments.",
};

beforeEach(() => {
  sendEmail = vi.fn();
  cache = new Map();
  properties = {};
  relay = load();
});

describe("Apps Script relay", () => {
  it("sends a valid message to the office address with reply-to set", () => {
    expect(post(valid)).toEqual({ success: true });
    expect(sendEmail).toHaveBeenCalledOnce();
    const mail = sendEmail.mock.calls[0][0];
    expect(mail.to).toBe("office@grounded-intelligence.eu");
    expect(mail.replyTo).toBe("ada@example.com");
    expect(mail.subject).toBe("[grounded-intelligence.eu] Systems design & architecture: Ada Lovelace");
    expect(mail.body).toContain("Company:  Analytical Engines Ltd");
    expect(mail.body).toContain(valid.message);
  });

  it("uses the RECIPIENT script property when set", () => {
    properties.RECIPIENT = "inbox@example.com";
    post(valid);
    expect(sendEmail.mock.calls[0][0].to).toBe("inbox@example.com");
  });

  it("rejects invalid data and sends nothing", () => {
    expect(post({ ...valid, email: "nope" })).toEqual({ success: false, error: "invalid_email" });
    expect(post({ ...valid, message: "short" })).toEqual({ success: false, error: "invalid_message" });
    expect(post({ ...valid, name: "" })).toEqual({ success: false, error: "invalid_name" });
    expect(JSON.parse(relay.doPost({ postData: { contents: "not json" } }).body)).toEqual({
      success: false,
      error: "server_error",
    });
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("removes line breaks from the subject", () => {
    post({ ...valid, name: "Ada\r\nBcc: x@example.com" });
    expect(sendEmail.mock.calls[0][0].subject).not.toMatch(/[\r\n]/);
  });

  it("silently drops honeypot submissions", () => {
    expect(post({ ...valid, website: "http://spam.example" })).toEqual({ success: true });
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("stops after the hourly limit", () => {
    properties.MAX_PER_HOUR = "2";
    expect(post(valid).success).toBe(true);
    expect(post(valid).success).toBe(true);
    expect(post(valid)).toEqual({ success: false, error: "rate_limited" });
    expect(sendEmail).toHaveBeenCalledTimes(2);
  });

  it("answers a health check", () => {
    expect(JSON.parse(relay.doGet().body)).toEqual({ success: true, service: "contact-relay" });
  });
});
