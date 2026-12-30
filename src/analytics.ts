import { maskReplayAttribute } from './replayPrivacy';
import { consentResolved, getAnalyticsConsent, hasReplayConsent } from './analyticsConsent';
function runAnalytics(action: () => void): void {
  try { action(); } catch { console.warn("PostHog analytics could not capture this action."); }
}

import { findRouteMeta } from './seo/routeMeta';
import { appStoreForUrl, type AppStoreName } from './content/appStores';
import type { PostHog } from 'posthog-js';

// Why the webinar form's registration was refused: a reason code, the HTTP
// status, the server's error code and its 4xx message with emails scrubbed.
const signupFailureProperties = ['reason', 'status', 'server_code', 'server_message'];
const integrationProperties = ['integration', 'category', 'stack', 'source_page'];
// Which revenue band a pricing visitor picked: a band id from pricingData.
const pricingProperties = ['revenue_band'];
const integrationEvents = ['integration_viewed', 'integration_stack_selected', 'integration_drawer_signup_clicked', 'integration_onboarding_requested', 'integration_onboarding_call_clicked'] as const;
// Keep this capture contract aligned with the other Spark frontend. Only public
// route labels and deliberately selected properties may leave the browser.
const allowedProperties = new Set([
  'token', 'distinct_id', '$device_id', '$user_id', '$anon_distinct_id',
  '$session_id', '$window_id', '$lib', '$lib_version', '$browser', '$browser_version',
  '$os', '$os_version', '$device_type', '$screen_height', '$screen_width',
  '$viewport_height', '$viewport_width', '$is_identified', '$process_person_profile',
  '$groups', '$group_type', '$group_key', 'surface', 'route', 'signup_source', 'booking_source',
  'initial_referring_domain',
  // Which AI assistant an install or connect click was for: chatgpt or claude.
  'assistant',
  // Which store listing an app_store_clicked was for: app_store, google_play or shopify.
  'store',
  // PostHog needs the user agent for bot classification and the cookieless
  // hash, and the referrer for channels. The referrer is set in before_send,
  // reduced to its origin (see referrerProperties).
  '$raw_user_agent', '$referrer', '$referring_domain', '$timezone',
  // The path a page_not_found event reports, without its query string.
  'missing_path',
  // The /integrations detail drawer (see captureIntegrationEvent): the
  // connector's slug and category, the visitor's other live tools as slugs,
  // and the route they came from. Free text never goes in these.
  ...integrationProperties,
  // The pricing calculator band a visitor picked (see capturePricingBandSelected).
  ...pricingProperties,
  // Why a signup_failed registration was refused (see captureSignupFailed).
  ...signupFailureProperties,
  // Scroll depth and time on page. $prev_pageview_pathname is rewritten to a
  // route label in before_send.
  '$prev_pageview_pathname', '$prev_pageview_duration',
  '$prev_pageview_max_scroll_percentage', '$prev_pageview_last_scroll_percentage',
  '$prev_pageview_max_content_percentage', '$prev_pageview_last_content_percentage',
  // Web vitals values only. The matching *_event attribution objects carry
  // element selectors and URLs, so they stay out.
  '$web_vitals_LCP_value', '$web_vitals_CLS_value', '$web_vitals_FCP_value', '$web_vitals_INP_value',
]);
// First-touch campaign parameters. Keep this list aligned with the app, which
// reads the same cross-subdomain cookie so signups inherit the landing click.
export const attributionParams = [
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid',
] as const;
attributionParams.forEach((key) => allowedProperties.add(key));
const allowedEvents = new Set(['$pageview', '$pageleave', '$web_vitals', '$identify', '$groupidentify', 'signup_completed', 'signup_clicked', 'demo_clicked', 'assistant_install_clicked', 'mcp_url_copied', 'app_store_clicked', 'meeting_booked', 'page_not_found', 'example_answer_viewed', 'signup_failed', 'pricing_band_selected', ...integrationEvents]);
// Cookieless capture (before a banner choice, and after a rejection) only
// counts visits. PostHog hashes the request IP with $raw_user_agent, $host and
// $timezone, so those must survive or the event is dropped at ingestion. The
// campaign values come from this page's URL and the referrer from the browser,
// not from storage, so ad clicks, UTM sources and search or social referrals
// stay attributable without a cookie. Without the referrer PostHog has no
// channel for a session and reports it as Unknown.
const cookielessProperties = new Set(['token', 'route', 'signup_source', 'assistant', 'store', 'missing_path', ...signupFailureProperties, ...integrationProperties, ...pricingProperties, '$raw_user_agent', '$timezone', '$referrer', '$referring_domain', ...attributionParams]);
const cookielessEvents = new Set(['$pageview', 'signup_clicked', 'demo_clicked', 'assistant_install_clicked', 'mcp_url_copied', 'app_store_clicked', 'meeting_booked', 'page_not_found', 'example_answer_viewed', 'signup_failed', 'pricing_band_selected', ...integrationEvents]);
const meetingBookedKey = 'spark:meeting_booked';
const internalDeviceKey = 'spark:analytics_internal';
// Same-origin route to PostHog so ad blockers do not drop events. The Netlify
// edge function netlify/edge-functions/posthog-relay.ts forwards it.
export const posthogRelayPath = '/spk-r';
let initialized = false;
// posthog-js is nearly half of the main bundle, so it loads as its own chunk
// after the page has rendered. Calls made before then wait in pendingActions.
let loadedSdk: PostHog | undefined;
let sdkRequest: Promise<void> | undefined;
let sdkLoadScheduled = false;
const pendingActions: Array<(posthog: PostHog) => void> = [];
// How long the SDK waits for CookieYes after it has loaded. See waitForConsent.
export const consentWaitMs = 2500;
let flushNow: (() => void) | undefined;
let urgent = false;

// Team devices opt out with ?spark_internal=1 (and back in with =0) so their
// anonymous visits stop mixing with prospects. The flag stays on the device.
function suppressed(): boolean {
  try {
    const flag = new URLSearchParams(window.location.search).get('spark_internal');
    if (flag === '1') window.localStorage.setItem(internalDeviceKey, '1');
    if (flag === '0') window.localStorage.removeItem(internalDeviceKey);
    return window.localStorage.getItem(internalDeviceKey) === '1';
  } catch {
    return false;
  }
}

// Recording follows hasReplayConsent and excludes account, authentication and
// billing routes.
function replayAllowed(): boolean {
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return !suppressed() && hasReplayConsent() && !path.startsWith('/r/')
    && !['/book-a-call', '/meeting-confirmed'].includes(path);
}

// SDK-generated events ($pageleave, $web_vitals) carry no route label, so
// derive one from the URL they describe.
function eventRoute(properties: Record<string, unknown>): string {
  if (typeof properties.route === 'string') return properties.route;
  try {
    if (typeof properties.$current_url === 'string') return analyticsRoute(new URL(properties.$current_url).pathname);
  } catch {
    // Fall through to the current page.
  }
  return analyticsRoute(window.location.pathname);
}

function registerAttribution(posthog: PostHog): void {
  const campaign: Record<string, string> = {};
  const params = new URLSearchParams(window.location.search);
  attributionParams.forEach((key) => {
    const value = params.get(key);
    if (value) campaign[key] = value.slice(0, 200);
  });
  if (document.referrer) {
    try {
      const referrer = new URL(document.referrer);
      if (!['sparkinventory.com', 'www.sparkinventory.com', 'app.sparkinventory.com'].includes(referrer.hostname)) {
        campaign.initial_referring_domain = referrer.hostname;
      }
    } catch {
      // Invalid browser referrers carry no useful attribution.
    }
  }
  posthog.register_once(campaign);
}

// The page's referrer as PostHog reports it: $referrer and $referring_domain,
// or $direct for both when there is none. The SDK's save_referrer stays off
// because it would keep the full referrer URL in the shared cookie, and with it
// off the SDK puts no referrer on events at all, so it is set here for every
// event, cookieless ones included. The URL is reduced to its origin, which is
// all most sites send anyway, so a search query or private path never leaves.
// After client-side navigation document.referrer still names the page that
// opened the site, the same session-wide value the SDK would report.
export function referrerProperties(): { $referrer: string; $referring_domain: string } {
  try {
    if (document.referrer) {
      const referrer = new URL(document.referrer);
      if (referrer.protocol === 'https:' || referrer.protocol === 'http:') {
        return { $referrer: `${referrer.origin}/`, $referring_domain: referrer.host };
      }
    }
  } catch {
    // Invalid browser referrers count as direct.
  }
  return { $referrer: '$direct', $referring_domain: '$direct' };
}

// Before a banner choice the SDK stays in its default cookieless state
// (opt_out_capturing_by_default), which writes nothing to the browser. Only an
// explicit choice, or losing an earlier acceptance, changes the stored state.
function applyConsent(posthog: PostHog): void {
  const consent = getAnalyticsConsent();
  const status = posthog.get_explicit_consent_status();
  if (consent === 'accepted' && status !== 'granted') {
    posthog.stopSessionRecording();
    posthog.opt_in_capturing({ captureEventName: false });
    registerAttribution(posthog);
  } else if ((consent === 'rejected' && status !== 'denied') || (consent === 'pending' && status === 'granted')) {
    posthog.stopSessionRecording();
    posthog.opt_out_capturing();
  }
  if (replayAllowed()) posthog.startSessionRecording();
  else posthog.stopSessionRecording();
}

// Calls back once the page has painted its first content. The load event can
// come before that paint, so waiting for load alone does not keep the SDK off
// the first render. Background tabs never paint, so a timer stands in.
function afterFirstContentfulPaint(callback: () => void): void {
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    callback();
  };
  const painted = () => performance.getEntriesByName('first-contentful-paint').length > 0;
  if (painted()) return finish();
  setTimeout(finish, 5000);
  try {
    const observer = new PerformanceObserver(() => {
      if (!painted()) return;
      observer.disconnect();
      finish();
    });
    observer.observe({ type: 'paint', buffered: true });
  } catch {
    finish();
  }
}

// Loads the SDK as soon as the page has painted, so it stays off the first
// render but short visits are still counted. A click or key press before then
// loads it straight away so CTA clicks are counted too.
function scheduleSdkLoad(): void {
  if (sdkLoadScheduled) return;
  sdkLoadScheduled = true;
  const load = () => { void loadAnalyticsSdk(); };
  window.addEventListener('pointerdown', load, { once: true, passive: true });
  window.addEventListener('keydown', load, { once: true });
  afterFirstContentfulPaint(load);
}

// CookieYes loads asynchronously and often reports the visitor's law after the
// first paint. Until it does, a US visitor reads as pending, so starting the
// SDK then sent the first pageview cookieless and every later event under a
// cookie id, splitting one visit into two visitors (about a third of cookie
// sessions in Nov 2026 had no pageview of their own). Wait for the banner,
// for at most consentWaitMs. A CTA click, or the tab being hidden, starts
// straight away so the click or a short visit is not lost to navigation.
function waitForConsent(callback: () => void): void {
  if (urgent || consentResolved()) return callback();
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    flushNow = undefined;
    clearTimeout(timer);
    document.removeEventListener('cookieyes_banner_load', finish);
    document.removeEventListener('visibilitychange', onHidden);
    callback();
  };
  const onHidden = () => { if (document.visibilityState === 'hidden') finish(); };
  const timer = setTimeout(finish, consentWaitMs);
  flushNow = finish;
  document.addEventListener('cookieyes_banner_load', finish);
  document.addEventListener('visibilitychange', onHidden);
}

export function loadAnalyticsSdk(): Promise<void> {
  sdkRequest ??= import('posthog-js').then(({ default: posthog }) => new Promise<void>((resolve) => {
    waitForConsent(() => {
      loadedSdk = posthog;
      for (const action of pendingActions.splice(0)) withAnalytics(action);
      resolve();
    });
  }), () => {
    pendingActions.length = 0;
    console.warn('PostHog analytics could not load.');
  });
  return sdkRequest;
}

// Runs the action now if the SDK is ready, otherwise once it loads.
function withAnalytics(action: (posthog: PostHog) => void): void {
  runAnalytics(() => {
    if (!initializeAnalytics()) return;
    if (loadedSdk) action(loadedSdk);
    else pendingActions.push(action);
  });
}

// True when analytics run on this page. Before the SDK has loaded this only
// schedules the load; the SDK is initialized with the consent current then.
export function initializeAnalytics(): boolean {
  const token = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN?.trim();
  if (!import.meta.env.PROD || typeof window === 'undefined' || !['sparkinventory.com', 'www.sparkinventory.com'].includes(window.location.hostname) || !token) return false;
  const posthog = loadedSdk;
  if (!posthog) {
    scheduleSdkLoad();
    return true;
  }
  if (initialized) {
    applyConsent(posthog);
    return true;
  }
  posthog.init(token, {
    api_host: posthogRelayPath,
    ui_host: 'https://us.posthog.com',
    defaults: '2026-05-30',
    cookieless_mode: 'on_reject',
    opt_out_capturing_by_default: true,
    persistence: 'localStorage+cookie',
    cross_subdomain_cookie: true,
    cookieWinsOnConflict: true,
    cookie_persisted_properties: [...attributionParams, 'initial_referring_domain'],
    secure_cookie: true,
    opt_out_persistence_by_default: true,
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: true,
    capture_dead_clicks: false,
    capture_exceptions: false,
    capture_heatmaps: false,
    capture_performance: { web_vitals: true, network_timing: false },
    disable_session_recording: true,
    disable_surveys: true,
    advanced_disable_feature_flags: true,
    enable_recording_console_log: false,
    session_recording: {
      maskAllInputs: true,
      maskTextSelector: 'input, textarea, select, [contenteditable], [data-analytics-private], .ph-mask',
      maskAllElementAttributes: false,
      maskAttributeFn: maskReplayAttribute,
      blockSelector: 'iframe, video, canvas, object, embed, [role="dialog"], [data-analytics-private], input[type="hidden"], input[type="file"]',
      recordCrossOriginIframes: false,
      recordHeaders: false,
      recordBody: false,
      captureJsonLd: false,
      maskCapturedNetworkRequestFn: (data) => 'entryType' in data ? null : ({ entryType: 'navigation', startTime: 0, duration: 0, name: "https://sparkinventory.com/" }),
    },
    person_profiles: 'identified_only',
    save_campaign_params: false,
    save_referrer: false,
    before_send: (event) => {
      const consent = getAnalyticsConsent();
      if (!event || suppressed()) return null;
      if (event.event === '$snapshot') {
        if (consent !== 'accepted' || !replayAllowed()) return null;
        const properties = Object.fromEntries(Object.entries(event.properties).filter(([key]) =>
          ['token', 'distinct_id', '$snapshot_data', '$snapshot_bytes', '$session_id', '$window_id'].includes(key)));
        return { ...event, properties, $set: undefined, $set_once: undefined };
      }
      if (consent === 'accepted' && event.properties.$cookieless_mode === true) return null;
      if (!allowedEvents.has(event.event)) return null;
      if (consent !== 'accepted' && ['$identify', '$groupidentify'].includes(event.event)) return null;
      const properties: Record<string, unknown> = Object.fromEntries(Object.entries(event.properties).filter(([key]) => allowedProperties.has(key)));
      properties.route = eventRoute(event.properties);
      if (typeof properties.$prev_pageview_pathname === 'string') {
        properties.$prev_pageview_pathname = analyticsRoute(properties.$prev_pageview_pathname);
      }
      // The cookie keeps first-touch campaign values for app signups, but an
      // event only reports the ones in this page's URL. Otherwise every later
      // visit from the browser would repeat the first ad click and PostHog
      // would classify it as that paid channel.
      const pageParams = new URLSearchParams(window.location.search);
      attributionParams.forEach((key) => {
        const value = pageParams.get(key);
        if (value) properties[key] = value.slice(0, 200);
        else delete properties[key];
      });
      Object.assign(properties, referrerProperties());
      if (consent !== 'accepted') {
        // Discard any event queued under a previously identified session.
        if (event.properties.$cookieless_mode !== true || !cookielessEvents.has(event.event)) return null;
        for (const key of Object.keys(properties)) {
          if (!cookielessProperties.has(key)) delete properties[key];
        }
        properties.distinct_id = '$posthog_cookieless';
        properties.$cookieless_mode = true;
      }
      properties.surface = 'landing';
      // Every captured event carries a route label. Rebuild the URL from it so
      // $current_url filters work for clicks too, without leaking the raw query.
      properties.$host = 'sparkinventory.com';
      properties.$pathname = properties.route;
      properties.$current_url = `https://sparkinventory.com${properties.route}`;
      return { ...event, properties, $set: undefined, $set_once: undefined };
    },
  });
  initialized = true;
  applyConsent(posthog);

  return true;
}

export function analyticsRoute(pathname: string): string {
  if (pathname.startsWith('/r/')) return '/r/:slug';
  // Soro articles are public pages at /blog/<slug>/ with no route entry of
  // their own. Without this every article view was counted as /404.
  const article = /^\/blog\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/.exec(pathname);
  if (article) return `/blog/${article[1]}`;
  if (pathname === '/book-a-call') return pathname;
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return findRouteMeta(normalized) ? normalized : '/404';
}

// The route of the page before this one in this tab, for source_page. Kept
// whether or not analytics run, so it is right once consent arrives.
let currentPageRoute: string | undefined;
let previousPageRoute: string | undefined;
export function notePageRoute(pathname: string): void {
  const route = analyticsRoute(pathname);
  if (route === currentPageRoute) return;
  previousPageRoute = currentPageRoute;
  currentPageRoute = route;
}

export function capturePageview(pathname: string): void {
  const route = analyticsRoute(pathname);
  withAnalytics((posthog) => posthog.capture('$pageview', { route }));
}

// Sent by the not-found page (and by a /blog/<slug>/ address with no article)
// with the address that was asked for, so broken inbound links can be found
// and redirected. The query string stays out; UTM tags and click ids from it
// are added in before_send like on any event, and the referrer says which site
// carried the link.
export function capturePageNotFound(pathname: string): void {
  const missingPath = pathname.slice(0, 300);
  withAnalytics((posthog) => posthog.capture('page_not_found', { route: '/404', missing_path: missingPath }));
}

export type AssistantName = 'chatgpt' | 'claude';
type CtaEvent = 'signup_clicked' | 'demo_clicked' | 'assistant_install_clicked' | 'mcp_url_copied' | 'app_store_clicked';

export function captureCta(event: CtaEvent, assistant?: AssistantName, store?: AppStoreName): void {
  const route = analyticsRoute(window.location.pathname);
  const properties: Record<string, string> = { route };
  if (assistant) properties.assistant = assistant;
  if (store) properties.store = store;
  withAnalytics((posthog) => posthog.capture(event, properties));
  // The click usually leaves the page, so do not hold it for CookieYes.
  urgent = true;
  flushNow?.();
}

// Sent when the webinar form's registration is refused, with why, so failed
// sign-ups can be told apart (an existing account, a blocked email, a password
// rule, a server error). Email addresses are scrubbed from the server message.
export function captureSignupFailed(details: {
  reason: string;
  status?: number;
  serverCode?: string;
  serverMessage?: string;
}): void {
  const route = analyticsRoute(window.location.pathname);
  const properties: Record<string, string | number> = { route, reason: details.reason };
  if (details.status !== undefined) properties.status = details.status;
  if (details.serverCode) properties.server_code = details.serverCode;
  if (details.serverMessage) {
    properties.server_message = details.serverMessage.replace(/[^\s@]+@[^\s@]+/g, '[email]').slice(0, 200);
  }
  withAnalytics((posthog) => posthog.capture('signup_failed', properties));
  urgent = true;
  flushNow?.();
}

// Sent once per page view when at least half of the example answer is on
// screen. ChatGPT ad visitors almost never scroll, and $pageleave scroll depth
// is missing for cookieless visits, so this says directly whether a visitor
// saw the answer. Counted in cookieless mode too, like the CTA clicks.
export function captureExampleAnswerViewed(): void {
  const route = analyticsRoute(window.location.pathname);
  withAnalytics((posthog) => posthog.capture('example_answer_viewed', { route }));
}

// Sent when a visitor picks a revenue band in the pricing calculator or tier
// table, so we can see which bands people look at, the free one included.
// revenueBand is a band id from the page's own list, never visitor text.
// Counted in cookieless mode too, like the CTA clicks.
export function capturePricingBandSelected(revenueBand: string): void {
  const route = analyticsRoute(window.location.pathname);
  withAnalytics((posthog) => posthog.capture('pricing_band_selected', { route, revenue_band: revenueBand }));
}

// The call-to-action a clicked link stands for, if any.
// - Calendly or /book-a-call: a demo request.
// - The app's sign-up or Shopify trial page: a sign-up.
// - The Spark Inventory listing in ChatGPT's plugin directory: a ChatGPT install, not a sign-up yet.
// - The "Connect Claude" button, which jumps to the connector instructions on the same page
//   (Claude has no install link; the visitor copies the server URL, see mcp_url_copied).
// - One of Spark's App Store, Google Play or Shopify App Store listings, with which one as `store`.
export function ctaForLink(url: URL, pageOrigin: string): { event: CtaEvent; assistant?: AssistantName; store?: AppStoreName } | undefined {
  if (url.hostname === 'calendly.com' || (url.origin === pageOrigin && url.pathname === '/book-a-call')) return { event: 'demo_clicked' };
  if (url.hostname === 'app.sparkinventory.com' && ['/sign-up', '/shopify-trial'].includes(url.pathname)) return { event: 'signup_clicked' };
  if (url.hostname === 'chatgpt.com' && url.pathname.startsWith('/plugins/')) return { event: 'assistant_install_clicked', assistant: 'chatgpt' };
  if (url.origin === pageOrigin && url.hash === '#claude') return { event: 'assistant_install_clicked', assistant: 'claude' };
  const store = appStoreForUrl(url);
  if (store) return { event: 'app_store_clicked', store };
  return undefined;
}

export type IntegrationEvent = typeof integrationEvents[number];

// Events from the /integrations detail drawer. `integration` and `stack` are
// connector slugs from the page's own list, never visitor text. source_page is
// the in-site route the visitor reached this page from, or `entry` when they
// landed on it. Counted in cookieless mode too, like the CTA clicks.
export function captureIntegrationEvent(
  event: IntegrationEvent,
  details: { integration: string; category?: string; stack?: string[] },
): void {
  const route = analyticsRoute(window.location.pathname);
  const properties: Record<string, string> = { route, integration: details.integration };
  if (details.category) properties.category = details.category;
  if (details.stack) properties.stack = details.stack.join(',').slice(0, 300);
  if (event === 'integration_viewed') properties.source_page = previousPageRoute ?? 'entry';
  withAnalytics((posthog) => posthog.capture(event, properties));
  if (event !== 'integration_viewed' && event !== 'integration_stack_selected') {
    // These clicks may leave the page, so do not hold them for CookieYes.
    urgent = true;
    flushNow?.();
  }
}

// Calendly redirects to /meeting-confirmed after a real booking. Count it once
// per browser session so a refresh or a later consent change does not re-count.
export function captureMeetingBooked(): void {
  withAnalytics((posthog) => {
    try { if (window.sessionStorage.getItem(meetingBookedKey)) return; } catch { /* storage unavailable */ }
    const params = new URLSearchParams(window.location.search);
    const bookingSource = params.get('source') === 'fishbowl_lp' || params.get('utm_content') === 'fishbowl_lp' ? 'fishbowl_lp' : 'demo';
    posthog.capture('meeting_booked', { route: '/meeting-confirmed', booking_source: bookingSource });
    try { window.sessionStorage.setItem(meetingBookedKey, '1'); } catch { /* storage unavailable */ }
  });
}
