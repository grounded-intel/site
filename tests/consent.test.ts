import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  CONSENT_CHANGE_EVENT,
  CONSENT_KEY,
  CONSENT_VERSION,
  getConsent,
  setConsent,
} from "../src/analytics/consent.ts";

describe("consent", () => {
  beforeEach(() => localStorage.clear());

  it("is undecided when nothing is stored", () => {
    expect(getConsent()).toBeNull();
  });

  it("stores and reads both choices", () => {
    setConsent(true);
    expect(getConsent()).toBe("granted");
    setConsent(false);
    expect(getConsent()).toBe("denied");
  });

  it("asks again after a version change or broken data", () => {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ v: CONSENT_VERSION - 1, analytics: true }));
    expect(getConsent()).toBeNull();
    localStorage.setItem(CONSENT_KEY, "{not json");
    expect(getConsent()).toBeNull();
  });

  it("announces the change", () => {
    const listener = vi.fn();
    window.addEventListener(CONSENT_CHANGE_EVENT, listener);
    setConsent(true);
    window.removeEventListener(CONSENT_CHANGE_EVENT, listener);
    expect((listener.mock.calls[0][0] as CustomEvent).detail).toBe("granted");
  });
});
