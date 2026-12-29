// CookieYes owns the consent choice on both Spark domains, and its geo rules
// pick the law per visitor. Under an opt-in law (gdpr: EU and UK) nothing
// counts until action:yes records a decision, so an initial analytics:no is
// not a rejection. Under an opt-out law (ccpa: the US notice) analytics is on
// until the visitor opts out, as the privacy policy says. CookieYes writes
// analytics:no before any choice there too (its ccpa default for the category
// is off, and the only dashboard switch for it also loads the category before
// consent under GDPR), so its first-visit values are not read as an opt-out:
// only an explicit choice (action:yes) or Global Privacy Control turns
// analytics off. An unknown law (CookieYes not loaded yet, or no banner
// configured for the region) is treated as opt-in.
// Keep this file aligned with web-app/src/helpers/analyticsConsent.ts in the
// monorepo.
export type AnalyticsConsent = 'pending' | 'accepted' | 'rejected';

declare global {
  interface Window {
    getCkyConsent?: () => { activeLaw?: string };
  }
  interface Navigator {
    globalPrivacyControl?: boolean;
  }
}

const optOutLaws = new Set(['ccpa']);
const consentCookiePrefix = 'cookieyes-consent=';

function parseConsent(cookie: string): Map<string, string> | undefined {
  try {
    return new Map(
      decodeURIComponent(cookie.slice(consentCookiePrefix.length))
        .split(',')
        .map((entry) => {
          const separator = entry.indexOf(':');
          return [entry.slice(0, separator), entry.slice(separator + 1)];
        }),
    );
  } catch {
    // Read as no recorded choice: collection stays off under an opt-in law, and
    // the opt-out default applies under the US notice.
    return undefined;
  }
}

// A visitor can carry two cookies with this name. CookieYes's subdomain consent
// sharing writes one for the whole domain and leaves the earlier single-host
// cookie in place, never updating it again. A recorded choice (action:yes) beats
// a cookie without one. document.cookie shows neither a cookie's domain nor when
// it was written, so conflicting recorded choices cannot be put in order: an
// analytics opt-out in any of them wins. A visitor who opted out before sharing
// and accepts later therefore stays opted out, the private side to err on. With
// a single cookie this returns that cookie.
function consentValues(): Map<string, string> | undefined {
  if (typeof document === 'undefined') return undefined;
  const stored = (document.cookie ?? '')
    .split(';')
    .map((part) => part.trim())
    .filter((entry) => entry.startsWith(consentCookiePrefix))
    .map(parseConsent)
    .filter((values): values is Map<string, string> => values !== undefined);
  const recorded = stored.filter((values) => values.get('action') === 'yes');
  const optedOut = recorded.find((values) => values.get('analytics') === 'no');
  return optedOut ?? recorded[recorded.length - 1] ?? stored[stored.length - 1];
}

// The law of the banner CookieYes chose for this visitor, or '' before its
// banner has loaded.
export function consentLaw(): string {
  try {
    return (typeof window !== 'undefined' && window.getCkyConsent?.().activeLaw) || '';
  } catch {
    return '';
  }
}

// True once the visitor's consent state can be read: CookieYes has reported
// the law for this visitor, or an earlier banner choice is stored. Before
// then a US visitor reads as pending, the same as an EU visitor who has not
// answered yet.
export function consentResolved(): boolean {
  return consentLaw() !== '' || consentValues()?.get('action') === 'yes';
}

export function isOptOutLaw(law = consentLaw()): boolean {
  return optOutLaws.has(law);
}

export function getAnalyticsConsent(): AnalyticsConsent {
  const values = consentValues();
  if (values?.get('action') !== 'yes') {
    if (!isOptOutLaw()) return 'pending';
    return hasGlobalPrivacyControl() ? 'rejected' : 'accepted';
  }
  if (values.get('analytics') === 'yes') return 'accepted';
  if (values.get('analytics') === 'no') return 'rejected';
  return 'pending';
}

export function hasAnalyticsConsent(): boolean {
  return getAnalyticsConsent() === 'accepted';
}

export function hasGlobalPrivacyControl(): boolean {
  return typeof navigator !== 'undefined' && navigator.globalPrivacyControl === true;
}

// Session replay follows analytics consent once CookieYes reports the law:
// after an explicit Accept under an opt-in law, and under the US notice until
// the visitor opts out of analytics. The US notice names the recording, and a
// browser sending Global Privacy Control is never recorded under it.
export function hasReplayConsent(): boolean {
  const law = consentLaw();
  if (law === '' || !hasAnalyticsConsent()) return false;
  return !isOptOutLaw(law) || !hasGlobalPrivacyControl();
}

export function subscribeAnalyticsConsent(onChange: () => void): () => void {
  document.addEventListener('cookieyes_banner_load', onChange);
  document.addEventListener('cookieyes_consent_update', onChange);
  window.addEventListener('focus', onChange);
  return () => {
    document.removeEventListener('cookieyes_banner_load', onChange);
    document.removeEventListener('cookieyes_consent_update', onChange);
    window.removeEventListener('focus', onChange);
  };
}
