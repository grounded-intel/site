import { describe, expect, it, vi } from "vitest";
import {
  buildRelayPayload,
  type ContactInput,
  DEFAULT_ENDPOINT,
  emptyContactInput,
  mailtoFallback,
  relayConfigFromEnv,
  submitContact,
  validateContact,
} from "../src/utils/contact.ts";

const valid: ContactInput = {
  ...emptyContactInput(),
  name: "Ada Lovelace",
  email: "ada@example.com",
  company: "Analytical Engines Ltd",
  topic: "systems-design",
  message: "We need help with an event-driven platform for our payments.",
  consent: true,
};

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("relayConfigFromEnv", () => {
  it("defaults to the FormSubmit endpoint for the office address", () => {
    expect(relayConfigFromEnv({})).toEqual({ endpoint: DEFAULT_ENDPOINT, accessKey: undefined, encoding: "json" });
    expect(DEFAULT_ENDPOINT).toBe("https://api.web3forms.com/submit");
  });

  it("uses the configured endpoint and access key", () => {
    const cfg = relayConfigFromEnv({
      VITE_CONTACT_ENDPOINT: " https://api.web3forms.com/submit ",
      VITE_CONTACT_ACCESS_KEY: "public-key",
    });
    expect(cfg).toEqual({
      endpoint: "https://api.web3forms.com/submit",
      accessKey: "public-key",
      encoding: "json",
    });
  });

  it("sends simple requests to Google Apps Script and FormSubmit", () => {
    const cfg = relayConfigFromEnv({ VITE_CONTACT_ENDPOINT: "https://script.google.com/macros/s/abc/exec" });
    expect(cfg.encoding).toBe("text");
    expect(relayConfigFromEnv({ VITE_CONTACT_ENDPOINT: "https://formsubmit.co/ajax/x@y.eu" }).encoding).toBe("form");
  });
});

describe("validateContact", () => {
  it("accepts a complete message", () => {
    expect(validateContact(valid)).toEqual({});
  });

  it("reports every missing field", () => {
    const errors = validateContact(emptyContactInput());
    expect(Object.keys(errors).sort()).toEqual(["consent", "email", "message", "name"]);
  });

  it("returns error codes for invalid values", () => {
    expect(validateContact({ ...valid, email: "ada@example" }).email).toBe("invalid");
    expect(validateContact({ ...valid, email: " " }).email).toBe("required");
    expect(validateContact({ ...valid, message: "Hi" }).message).toBe("tooShort");
    expect(validateContact({ ...valid, message: "x".repeat(5001) }).message).toBe("tooLong");
  });
});

describe("buildRelayPayload", () => {
  it("sets subject and reply-to fields for the common relays", () => {
    const payload = buildRelayPayload(valid, { endpoint: DEFAULT_ENDPOINT });
    expect(payload.subject).toBe("[grounded-intelligence.eu] Systems design & architecture: Ada Lovelace");
    expect(payload.replyto).toBe("ada@example.com");
    expect(payload._subject).toBeUndefined();
    expect(payload.replyto).toBe("ada@example.com");
    expect(payload).not.toHaveProperty("access_key");
    expect(payload).not.toHaveProperty("consent");
    expect(payload.language).toBe("English");
  });

  it("uses the English topic title and the visitor language", () => {
    const payload = buildRelayPayload(valid, { endpoint: DEFAULT_ENDPOINT }, "de");
    expect(payload.topic).toBe("Systems design & architecture");
    expect(payload.language).toBe("Deutsch");
    expect(buildRelayPayload({ ...valid, topic: "" }, { endpoint: "x" }).topic).toBe("General enquiry");
  });

  it("adds the access key when configured", () => {
    expect(buildRelayPayload(valid, { endpoint: "x", accessKey: "k" }).access_key).toBe("k");
  });
});

describe("submitContact", () => {
  const config = { endpoint: "https://relay.test/submit" };

  it("posts JSON to the relay and reports success", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { success: "true" }));
    await expect(submitContact(valid, config, fetchMock)).resolves.toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(config.endpoint);
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body).email).toBe("ada@example.com");
  });

  it("posts text/plain to Apps Script so the browser sends no preflight", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { success: true }));
    await submitContact(valid, { endpoint: "https://script.google.com/x", encoding: "text" }, fetchMock);
    expect(fetchMock.mock.calls[0][1].headers["Content-Type"]).toBe("text/plain;charset=utf-8");
  });

  it("posts form fields to FormSubmit so the browser sends no preflight", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { success: "true" }));
    await submitContact(valid, { endpoint: "https://formsubmit.co/ajax/x@y.eu", encoding: "form" }, fetchMock);
    const init = fetchMock.mock.calls[0][1];
    expect(init.headers["Content-Type"]).toBe("application/x-www-form-urlencoded;charset=utf-8");
    const fields = new URLSearchParams(init.body);
    expect(fields.get("email")).toBe("ada@example.com");
    expect(fields.get("_replyto")).toBe("ada@example.com");
  });

  it("gives up when the relay does not answer in time", async () => {
    const hang = (_url: string, init: RequestInit) =>
      new Promise<Response>((_resolve, reject) =>
        init.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError"))),
      );
    const result = await submitContact(valid, { ...config, timeoutMs: 20 }, hang as typeof fetch);
    expect(result).toEqual({ ok: false, error: "The relay did not answer in time." });
  });

  it("reports failure on an HTTP error", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(500, {}));
    await expect(submitContact(valid, config, fetchMock)).resolves.toMatchObject({ ok: false });
  });

  it("reports failure when the relay says success=false", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { success: "false", message: "Activate form" }));
    await expect(submitContact(valid, config, fetchMock)).resolves.toMatchObject({ ok: false });
  });

  it("reports failure on a network error", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError("offline"));
    await expect(submitContact(valid, config, fetchMock)).resolves.toMatchObject({ ok: false });
  });

  it("does not send when the honeypot is filled", async () => {
    const fetchMock = vi.fn();
    await expect(submitContact({ ...valid, website: "http://spam" }, config, fetchMock)).resolves.toEqual({
      ok: true,
      spam: true,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not send an invalid form", async () => {
    const fetchMock = vi.fn();
    await expect(submitContact({ ...valid, consent: false }, config, fetchMock)).resolves.toMatchObject({ ok: false });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("mailtoFallback", () => {
  it("encodes subject and body", () => {
    expect(mailtoFallback({ topic: "systems-design", message: "Hello there" })).toBe(
      "mailto:office@grounded-intelligence.eu?subject=Systems%20design%20%26%20architecture&body=Hello%20there",
    );
  });
});
