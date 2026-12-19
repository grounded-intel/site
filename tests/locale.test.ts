import { afterEach, describe, expect, it, vi } from "vitest";
import { detectLocale, getLocale, initLocale, LOCALE_EVENT, preferredLocale, setLocale } from "../src/i18n/locale.ts";

describe("detectLocale", () => {
  it("picks the first supported browser language", () => {
    expect(detectLocale(["de-AT", "en-US"])).toBe("de");
    expect(detectLocale(["fr-FR", "en-GB", "de"])).toBe("en");
    expect(detectLocale(["DE"])).toBe("de");
  });

  it("falls back to English", () => {
    expect(detectLocale(["fr", "it"])).toBe("en");
    expect(detectLocale([])).toBe("en");
  });
});

describe("initLocale and setLocale", () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("takes the language of the page from its address", () => {
    expect(initLocale("de")).toBe("de");
    expect(document.documentElement.lang).toBe("de");
  });

  it("prefers the browser language when there is no stored choice", () => {
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["de-AT", "en"]);
    expect(preferredLocale()).toBe("de");
  });

  it("prefers a stored choice and stores a new one", () => {
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["de-AT"]);
    localStorage.setItem("gi-locale", "en");
    expect(preferredLocale()).toBe("en");
    initLocale("en");

    const listener = vi.fn();
    window.addEventListener(LOCALE_EVENT, listener);
    setLocale("de");
    window.removeEventListener(LOCALE_EVENT, listener);
    expect(getLocale()).toBe("de");
    expect(localStorage.getItem("gi-locale")).toBe("de");
    expect(listener).toHaveBeenCalledOnce();
  });
});
