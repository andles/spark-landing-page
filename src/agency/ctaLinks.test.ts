import { describe, expect, it } from "vitest";
import { buildCtaUrls } from "./ctaLinks";

const params = (url: string) => Object.fromEntries(new URL(url).searchParams);

describe("text Sparki link", () => {
  it("goes to the app's text-to-sign-up page tagged as the site on a plain visit", () => {
    const { textSparkiUrl } = buildCtaUrls("", { source: "home_hero" });
    expect(textSparkiUrl.split("?")[0]).toBe("https://app.sparkinventory.com/text-sparki");
    expect(params(textSparkiUrl)).toEqual({ utm_source: "website", utm_medium: "cta", utm_content: "home_hero" });
  });

  it("keeps an ad's own tags instead of the site's", () => {
    const { textSparkiUrl } = buildCtaUrls("?utm_source=facebook&utm_medium=paid_social&utm_campaign=text&gclid=abc", { source: "home_hero" });
    expect(params(textSparkiUrl)).toEqual({ utm_source: "facebook", utm_medium: "paid_social", utm_campaign: "text", gclid: "abc", utm_content: "home_hero" });
  });

  it("is tagged as the site without a page source", () => {
    expect(params(buildCtaUrls().textSparkiUrl)).toEqual({ utm_source: "website", utm_medium: "cta" });
  });

  it("leaves the existing sign-up link unchanged", () => {
    expect(buildCtaUrls().signupUrl).toBe("https://app.sparkinventory.com/sign-up");
  });
});
