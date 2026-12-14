// ─────────────────────────────────────────────────────────────────────────────
// Site-wide CTA link builder: Calendly booking + app signup, with the page's
// own UTM parameters forwarded so ad attribution survives into the booking
// and the signup.
//
// - Incoming utm_* / gclid on the landing URL are forwarded as-is and take
//   precedence over any page defaults.
// - A page may pass `defaults` (applied only when the visitor has no UTMs)
//   and a `source` tag, which is always added as utm_content (Calendly stores
//   it) and as `source=` on the signup URL, so the page stays identifiable
//   no matter what the ad passed.
// - The URL hash (#section) is not part of the query string, so in-page
//   anchors never interfere with any of this.
//
// useCtaLinks() renders default links during SSR and hydration, then reads the
// live browser query string so attribution is preserved.
// ─────────────────────────────────────────────────────────────────────────────
import { useSyncExternalStore } from "react";
import { CALENDLY_URL } from "./calendly";
import type { SignupPlanSlug } from "./pricingData";

export const SIGNUP_URL_BASE =
  import.meta.env.VITE_SIGNUP_URL_BASE?.trim() || "https://app.sparkinventory.com/sign-up";

/**
 * The app page that opens Messages with "Hi Sparki, I'd like to get started"
 * typed in (a QR code on a computer), so a visitor can sign up over text.
 */
export const TEXT_SPARKI_URL_BASE = "https://app.sparkinventory.com/text-sparki";

/**
 * Sign-up by text ships hidden. Build with VITE_TEXT_SPARKI_SIGNUP=true once the
 * app has SMS_SIGNUP_ENABLED on in production (carrier approval of the Text
 * with Sparki campaign). Read at build time, so the prerendered HTML matches.
 */
export const TEXT_SPARKI_SIGNUP_ENABLED = import.meta.env.VITE_TEXT_SPARKI_SIGNUP?.trim() === "true";

/** Attribution for a text sign-up started from the site rather than from an ad. */
const TEXT_SPARKI_DEFAULTS: Record<string, string> = { utm_source: "website", utm_medium: "cta" };

/** Attribution params preserved across the landing, booking, and signup flow. */
const FORWARDED_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "li_fat_id", "oppref"];

export interface CtaLinkOptions {
  /** Applied only when the visitor arrived without their own UTMs. */
  defaults?: Record<string, string>;
  /** Page identifier, added as utm_content (unless the ad set one) and source=. */
  source?: string;
  /** Optional campaign-specific scheduling URL. */
  bookUrlBase?: string;
}

export interface CtaLinks {
  bookUrl: string;
  signupUrl: string;
  /** The app's text-to-sign-up page. Show it only when TEXT_SPARKI_SIGNUP_ENABLED. */
  textSparkiUrl: string;
}

export interface SignupIntent {
  plan: SignupPlanSlug;
}

const subscribeToSearch = () => () => {};
const getClientSearch = () => window.location.search;
const getServerSearch = () => "";

/**
 * Adds a plan-selection contract to an app signup URL without disturbing its
 * attribution parameters. The app allowlists these values before using them.
 */
export function withSignupIntent(signupUrl: string, intent: SignupIntent): string {
  const url = new URL(signupUrl);
  url.searchParams.set('plan', intent.plan);
  return url.toString();
}

export function buildCtaUrls(search: string = "", opts: CtaLinkOptions = {}): CtaLinks {
  const incoming = new URLSearchParams(search);
  const hasIncomingUtms = FORWARDED_PARAMS.some((k) => incoming.get(k));

  const params: Record<string, string> = hasIncomingUtms ? {} : { ...(opts.defaults ?? {}) };
  for (const key of FORWARDED_PARAMS) {
    const v = incoming.get(key);
    if (v) params[key] = v;
  }
  if (opts.source && !params.utm_content) params.utm_content = opts.source;

  const qs = new URLSearchParams(params).toString();
  const signupParams = new URLSearchParams(opts.source ? { source: opts.source } : {});
  for (const [k, v] of Object.entries(params)) signupParams.set(k, v);
  const signupQs = signupParams.toString();
  const bookUrlBase = opts.bookUrlBase?.trim() || CALENDLY_URL;

  // The text page turns campaign tags into a ref code in the prefilled text, so
  // a visit from an ad keeps the ad's tags and a plain visit is tagged as the site.
  const textParams = new URLSearchParams(hasIncomingUtms ? params : { ...TEXT_SPARKI_DEFAULTS, ...params });

  return {
    bookUrl: qs ? `${bookUrlBase}?${qs}` : bookUrlBase,
    signupUrl: signupQs ? `${SIGNUP_URL_BASE}?${signupQs}` : SIGNUP_URL_BASE,
    textSparkiUrl: `${TEXT_SPARKI_URL_BASE}?${textParams.toString()}`,
  };
}

/**
 * CTA links for the current page, with the page's UTMs merged after hydration.
 * `opts` must be stable across renders (module constant or memoized).
 */
export function useCtaLinks(opts?: CtaLinkOptions): CtaLinks {
  const search = useSyncExternalStore(subscribeToSearch, getClientSearch, getServerSearch);
  return buildCtaUrls(search, opts);
}
