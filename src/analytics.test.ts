import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

const sdk = vi.hoisted(() => ({
  init: vi.fn(),
  get_explicit_consent_status: vi.fn(),
  startSessionRecording: vi.fn(),
  stopSessionRecording: vi.fn(), capture: vi.fn(), identify: vi.fn(), reset: vi.fn(),
  get_property: vi.fn(), get_distinct_id: vi.fn(), getGroups: vi.fn(() => ({})),
  resetGroups: vi.fn(), group: vi.fn(), register_once: vi.fn(), opt_out_capturing: vi.fn(), has_opted_out_capturing: vi.fn(), opt_in_capturing: vi.fn(),
}));
vi.mock('posthog-js', () => ({ default: sdk }));

beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  let consent = 'pending';
  sdk.get_explicit_consent_status.mockImplementation(() => consent);
  sdk.opt_in_capturing.mockImplementation(() => { consent = 'granted'; });
  sdk.opt_out_capturing.mockImplementation(() => { consent = 'denied'; });
  sdk.getGroups.mockReturnValue({});
  vi.stubEnv('PROD', true);
  vi.stubEnv('VITE_POSTHOG_PROJECT_TOKEN', 'phc_test');
  vi.stubEnv('VITE_POSTHOG_HOST', 'https://us.i.posthog.com');
  vi.stubGlobal('window', { location: { hostname: 'sparkinventory.com', pathname: '/', search: '?utm_source=google&email=private@example.com' } });
  vi.stubGlobal('document', { cookie: 'cookieyes-consent=action:yes,consent:yes,analytics:yes', referrer: 'https://search.example/path?secret=value' });
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

// Imports the module with the SDK already loaded, as it is once the page has
// rendered, so calls reach PostHog synchronously.
async function loadAnalytics() {
  const analytics = await import('./analytics');
  await analytics.loadAnalyticsSdk();
  return analytics;
}

it('keeps the SDK off the first render and replays queued calls in order', async () => {
  vi.useFakeTimers();
  const listeners = new Map<string, () => void>();
  Object.assign(window, { addEventListener: vi.fn((type: string, listener: () => void) => { listeners.set(type, listener); }) });
  let painted = false;
  vi.stubGlobal('performance', { getEntriesByName: (name: string) => (painted && name === 'first-contentful-paint' ? [{}] : []) });
  let onPaint = () => {};
  vi.stubGlobal('PerformanceObserver', class { constructor(callback: () => void) { onPaint = callback; } observe() {} disconnect() {} });
  const analytics = await import('./analytics');
  analytics.capturePageview('/');
  analytics.captureCta('demo_clicked');
  await vi.dynamicImportSettled();
  expect(sdk.init).not.toHaveBeenCalled();
  // The first paint, or a click or key press before it, loads the SDK.
  expect([...listeners.keys()]).toEqual(['pointerdown', 'keydown']);
  painted = true;
  onPaint();
  await vi.dynamicImportSettled();
  expect(sdk.init).toHaveBeenCalledTimes(1);
  expect(sdk.capture.mock.calls).toEqual([['$pageview', { route: '/' }], ['demo_clicked', { route: '/' }]]);
  expect(sdk.init.mock.invocationCallOrder[0]).toBeLessThan(sdk.capture.mock.invocationCallOrder[0]);
  vi.useRealTimers();
});

describe('PostHog capture boundary', () => {
  it('does not initialize on previews, localhost, or missing configuration', async () => {
    const analytics = await loadAnalytics();
    window.location.hostname = 'preview.example.com';
    analytics.capturePageview('/');
    expect(sdk.init).not.toHaveBeenCalled();
    window.location.hostname = 'sparkinventory.com';
    vi.stubEnv('VITE_POSTHOG_PROJECT_TOKEN', '');
    analytics.capturePageview('/');
    expect(sdk.init).not.toHaveBeenCalled();
    vi.stubEnv('VITE_POSTHOG_PROJECT_TOKEN', 'phc_test');
    vi.stubEnv('PROD', false);
    analytics.capturePageview('/');
    expect(sdk.init).not.toHaveBeenCalled();
  });
  it('captures only chosen attribution and disables automatic collection', async () => {
    const analytics = await loadAnalytics();
    analytics.capturePageview('/');
    analytics.capturePageview('/pricing');
    expect(sdk.init).toHaveBeenCalledTimes(1);
    expect(sdk.init.mock.calls[0][1]).toMatchObject({ autocapture: false, capture_pageview: false, disable_session_recording: true, capture_exceptions: false, cross_subdomain_cookie: true, cookieWinsOnConflict: true });
    expect(sdk.register_once).toHaveBeenCalledWith({ utm_source: 'google', initial_referring_domain: 'search.example' });
  });
  it('removes raw URLs, titles, record data and person properties before sending', async () => {
    const analytics = await loadAnalytics();
    analytics.capturePageview('/');
    const filter = sdk.init.mock.calls[0][1].before_send;
    const result = filter({ event: '$pageview', $set_once: { $initial_current_url: 'private-reset-token' }, properties: { distinct_id: 'anonymous', route: '/', $current_url: 'https://sparkinventory.com/reset?token=secret', $title: 'Customer Name', $set: { email: 'private@example.com' }, $set_once: { $initial_current_url: 'secret' }, record: { name: 'private' } } });
    expect(result.$set_once).toBeUndefined();
    // The page URL in this suite carries ?utm_source=google, so the landing hit
    // reports it. The referrer's path and query (?secret=value) never leave.
    expect(result.properties).toEqual({ distinct_id: 'anonymous', route: '/', surface: 'landing', utm_source: 'google', $referrer: 'https://search.example/', $referring_domain: 'search.example', $host: 'sparkinventory.com', $pathname: '/', $current_url: 'https://sparkinventory.com/' });
    expect(filter({ event: '$autocapture', properties: {} })).toBeNull();
  });
  it('does not let an unavailable SDK block navigation', async () => {
    const analytics = await loadAnalytics();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    sdk.init.mockImplementation(() => { throw new Error('SDK unavailable'); });
    expect(() => analytics.capturePageview('/')).not.toThrow();
    expect(console.warn).toHaveBeenCalled();
  });
});

 it('redacts unlisted prospect slugs and unknown paths', async () => {
  const { analyticsRoute } = await loadAnalytics();
  expect(analyticsRoute('/r/private-prospect')).toBe('/r/:slug');
  expect(analyticsRoute('/private-customer')).toBe('/404');
  expect(analyticsRoute('/pricing/')).toBe('/pricing');
 });

it('counts cookieless before a choice and switches with the banner', async () => {
  const analytics = await loadAnalytics();
  document.cookie = '';
  analytics.capturePageview('/');
  expect(sdk.init.mock.calls[0][1]).toMatchObject({ cookieless_mode: 'on_reject', opt_out_capturing_by_default: true, opt_out_persistence_by_default: true });
  // The default cookieless state needs no stored opt-out.
  expect(sdk.opt_out_capturing).not.toHaveBeenCalled();
  expect(sdk.opt_in_capturing).not.toHaveBeenCalled();
  expect(sdk.capture).toHaveBeenCalledTimes(1);
  document.cookie = 'cookieyes-consent=action:yes,consent:yes,analytics:yes';
  analytics.capturePageview('/');
  expect(sdk.opt_in_capturing).toHaveBeenCalledTimes(1);
  expect(sdk.capture).toHaveBeenCalledTimes(2);
  document.cookie = '';
  analytics.capturePageview('/');
  expect(sdk.opt_out_capturing).toHaveBeenCalledTimes(1);
  expect(sdk.capture).toHaveBeenCalledTimes(3);
});

it('sends through the first-party relay', async () => {
  const analytics = await loadAnalytics();
  analytics.capturePageview('/');
  expect(sdk.init.mock.calls[0][1]).toMatchObject({ api_host: '/spk-r', ui_host: 'https://us.posthog.com' });
});

it('switches to cookieless capture on rejection and back on acceptance', async () => {
  const analytics = await loadAnalytics();
  document.cookie = 'cookieyes-consent=action:yes,consent:yes,analytics:yes';
  analytics.capturePageview('/');
  expect(sdk.capture).toHaveBeenCalledTimes(1);
  document.cookie = 'cookieyes-consent=action:yes,consent:no,analytics:no';
  analytics.capturePageview('/');
  expect(sdk.capture).toHaveBeenCalledTimes(2);
  expect(sdk.opt_out_capturing).toHaveBeenCalled();
  document.cookie = 'cookieyes-consent=action:yes,consent:yes,analytics:yes';
  sdk.has_opted_out_capturing.mockReturnValue(true);
  analytics.capturePageview('/');
  expect(sdk.opt_in_capturing).toHaveBeenCalledWith({ captureEventName: false });
  expect(sdk.capture).toHaveBeenCalledTimes(3);
});

it('re-enables capture on first load after consent is granted again', async () => {
  const analytics = await loadAnalytics();
  sdk.has_opted_out_capturing.mockReturnValue(true);
  analytics.capturePageview('/');
  expect(sdk.init.mock.calls[0][1].opt_out_persistence_by_default).toBe(true);
  expect(sdk.opt_in_capturing.mock.invocationCallOrder[0]).toBeLessThan(sdk.capture.mock.invocationCallOrder[0]);
});


describe('hybrid consent privacy boundary', () => {
  it('keeps a first-visit default cookieless without recording a rejection', async () => {
    const analytics = await loadAnalytics();
    document.cookie = 'cookieyes-consent=action:no,consent:no,analytics:no';
    analytics.capturePageview('/');
    expect(sdk.opt_out_capturing).not.toHaveBeenCalled();
    expect(sdk.register_once).not.toHaveBeenCalled();
    expect(sdk.startSessionRecording).not.toHaveBeenCalled();
    const filter = sdk.init.mock.calls[0][1].before_send;
    expect(filter({ event: '$pageview', properties: { route: '/', distinct_id: 'anonymous' } })).toBeNull();
    expect(filter({ event: '$pageview', properties: { route: '/', $cookieless_mode: true, $session_id: 'session', $browser: 'Chrome' } }).properties)
      .toEqual({ route: '/', utm_source: 'google', $referrer: 'https://search.example/', $referring_domain: 'search.example', distinct_id: '$posthog_cookieless', $cookieless_mode: true, surface: 'landing', $host: 'sparkinventory.com', $pathname: '/', $current_url: 'https://sparkinventory.com/' });
    expect(filter({ event: '$identify', properties: { $cookieless_mode: true } })).toBeNull();
  });
  it('keeps the Google click id and UTM tags from the URL on cookieless visits', async () => {
    const analytics = await loadAnalytics();
    document.cookie = '';
    window.location.search = '?gclid=Cj0abc&utm_source=google&utm_medium=cpc&utm_campaign=brand&email=private@example.com';
    analytics.capturePageview('/');
    const filter = sdk.init.mock.calls[0][1].before_send;
    const result = filter({ event: '$pageview', properties: { route: '/', $cookieless_mode: true, utm_term: 'stale' } });
    expect(result.properties).toMatchObject({ gclid: 'Cj0abc', utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'brand' });
    expect(result.properties.utm_term).toBeUndefined();
    expect(result.properties.email).toBeUndefined();
    document.cookie = 'cookieyes-consent=action:yes,consent:no,analytics:no';
    expect(filter({ event: 'demo_clicked', properties: { route: '/', $cookieless_mode: true } }).properties.gclid).toBe('Cj0abc');
  });
  it('sends only cookieless measurements after rejection', async () => {
    const analytics = await loadAnalytics();
    document.cookie = 'cookieyes-consent=action:yes,consent:no,analytics:no';
    analytics.capturePageview('/');
    expect(sdk.init.mock.calls[0][1].cookieless_mode).toBe('on_reject');
    expect(sdk.opt_out_capturing).toHaveBeenCalled();
    expect(sdk.startSessionRecording).not.toHaveBeenCalled();
    expect(sdk.register_once).not.toHaveBeenCalled();
    const filter = sdk.init.mock.calls[0][1].before_send;
    const properties = { token:'phc_test', route:'/', distinct_id:'old-user', $user_id:'old-user', $groups:{tenant:'tenant-1'}, utm_campaign:'campaign', $session_id:'session', $cookieless_mode:true };
    expect(filter({event:'$pageview',properties}).properties).toMatchObject({distinct_id:'$posthog_cookieless',$cookieless_mode:true});
    for (const key of ['$user_id','$groups','$session_id','utm_campaign']) expect(filter({event:'$pageview',properties}).properties[key]).toBeUndefined();
    expect(filter({event:'$identify',properties})).toBeNull();
    expect(filter({event:'$snapshot',properties})).toBeNull();
    expect(filter({event:'$pageview',properties:{route:'/',distinct_id:'old-user'}})).toBeNull();
  });
  it('masks replay, drops networks, and blocks payment subtrees', async () => {
    const analytics = await loadAnalytics();
    Object.assign(window, { getCkyConsent: () => ({ activeLaw: 'gdpr' }) });
    window.location.pathname = '/dashboard';
    analytics.capturePageview('/dashboard');
    expect(sdk.startSessionRecording).toHaveBeenCalled();
    const config = sdk.init.mock.calls[0][1];
    expect(config.session_recording).toMatchObject({maskAllInputs:true,maskTextSelector:'input, textarea, select, [contenteditable], [data-analytics-private], .ph-mask',maskAllElementAttributes:false,recordBody:false,recordHeaders:false});
    expect(config.session_recording.blockSelector).toContain('[role="dialog"]');
    expect(config.session_recording.blockSelector).toContain('iframe');
    expect(config.session_recording.maskCapturedNetworkRequestFn({entryType:'resource',name:'https://private-url'})).toBeNull();
    expect(config.session_recording.maskCapturedNetworkRequestFn({name:'https://private-url?token=secret'}).name).not.toContain('secret');
    const snapshot={event:'$snapshot',properties:{$snapshot_data:[{masked:true}],$snapshot_bytes:30,distinct_id:'user'}};
    expect(config.before_send(snapshot)).not.toBeNull();
    document.cookie = 'cookieyes-consent=action:yes,consent:no,analytics:no';
    analytics.capturePageview('/');
    expect(sdk.stopSessionRecording).toHaveBeenCalled();
    expect(config.before_send(snapshot)).toBeNull();
  });
});

describe('US notice banner (CookieYes ccpa law)', () => {
  const usNotice = () => Object.assign(window, { getCkyConsent: () => ({ activeLaw: 'ccpa' }) });

  it('captures with cookies from the notice defaults without a click', async () => {
    const analytics = await loadAnalytics();
    usNotice();
    document.cookie = 'cookieyes-consent=consent:no,analytics:yes,advertisement:yes';
    analytics.capturePageview('/');
    expect(sdk.opt_in_capturing).toHaveBeenCalledWith({ captureEventName: false });
    expect(sdk.register_once).toHaveBeenCalled();
    const filter = sdk.init.mock.calls[0][1].before_send;
    expect(filter({ event: '$pageview', properties: { route: '/', distinct_id: 'visitor', $session_id: 'session' } }).properties)
      .toMatchObject({ distinct_id: 'visitor', $session_id: 'session' });
    expect(filter({ event: '$identify', properties: { distinct_id: 'visitor' } })).not.toBeNull();
  });

  const snapshot = { event: '$snapshot', properties: { $snapshot_data: [{ masked: true }], distinct_id: 'visitor' } };

  it('records masked replay under the notice until the visitor opts out', async () => {
    const analytics = await loadAnalytics();
    usNotice();
    window.location.pathname = '/pricing';
    document.cookie = 'cookieyes-consent=consent:no,analytics:yes,advertisement:yes';
    analytics.capturePageview('/pricing');
    expect(sdk.startSessionRecording).toHaveBeenCalled();
    const filter = sdk.init.mock.calls[0][1].before_send;
    expect(filter(snapshot)).not.toBeNull();
    document.cookie = 'cookieyes-consent=action:yes,consent:yes,analytics:no,advertisement:no';
    analytics.capturePageview('/pricing');
    expect(sdk.stopSessionRecording).toHaveBeenCalled();
    expect(filter(snapshot)).toBeNull();
  });

  it('treats Global Privacy Control as an opt-out under the notice', async () => {
    const analytics = await loadAnalytics();
    usNotice();
    vi.stubGlobal('navigator', { globalPrivacyControl: true });
    window.location.pathname = '/pricing';
    document.cookie = 'cookieyes-consent=consent:no,analytics:yes,advertisement:yes';
    analytics.capturePageview('/pricing');
    expect(sdk.opt_in_capturing).not.toHaveBeenCalled();
    expect(sdk.register_once).not.toHaveBeenCalled();
    expect(sdk.startSessionRecording).not.toHaveBeenCalled();
    expect(sdk.init.mock.calls[0][1].before_send(snapshot)).toBeNull();
  });

  it('keeps Global Privacy Control as an opt-out even after an explicit Accept', async () => {
    const analytics = await loadAnalytics();
    usNotice();
    vi.stubGlobal('navigator', { globalPrivacyControl: true });
    window.location.pathname = '/pricing';
    document.cookie = 'cookieyes-consent=action:yes,consent:yes,analytics:yes,advertisement:yes';
    analytics.capturePageview('/pricing');
    expect(sdk.opt_in_capturing).not.toHaveBeenCalled();
    expect(sdk.startSessionRecording).not.toHaveBeenCalled();
    expect(sdk.init.mock.calls[0][1].before_send(snapshot)).toBeNull();
  });

  it('waits for the law before honoring a stored Accept under Global Privacy Control', async () => {
    const { consentResolved, getAnalyticsConsent } = await import('./analyticsConsent');
    vi.stubGlobal('navigator', { globalPrivacyControl: true });
    document.cookie = 'cookieyes-consent=action:yes,consent:yes,analytics:yes';
    Object.assign(window, { getCkyConsent: undefined });
    expect(consentResolved()).toBe(false);
    expect(getAnalyticsConsent()).toBe('pending');
    Object.assign(window, { getCkyConsent: () => ({ activeLaw: 'gdpr' }) });
    expect(consentResolved()).toBe(true);
    expect(getAnalyticsConsent()).toBe('accepted');
    usNotice();
    expect(getAnalyticsConsent()).toBe('rejected');
  });

  // CookieYes writes analytics:no before any choice under the US notice (its
  // ccpa default for the category is off). That is not an opt-out.
  it('captures with cookies when CookieYes writes analytics:no before any choice', async () => {
    const analytics = await loadAnalytics();
    usNotice();
    document.cookie = 'cookieyes-consent=action:no,consent:yes,analytics:no,advertisement:no';
    analytics.capturePageview('/');
    expect(sdk.opt_in_capturing).toHaveBeenCalledWith({ captureEventName: false });
    expect(sdk.register_once).toHaveBeenCalled();
    expect(sdk.opt_out_capturing).not.toHaveBeenCalled();
  });
  it('captures with cookies under the notice before CookieYes writes its cookie', async () => {
    const analytics = await loadAnalytics();
    usNotice();
    document.cookie = '';
    analytics.capturePageview('/');
    expect(sdk.opt_in_capturing).toHaveBeenCalled();
  });
  it('keeps an opt-in law cookieless until an explicit Accept', async () => {
    const analytics = await loadAnalytics();
    Object.assign(window, { getCkyConsent: () => ({ activeLaw: 'gdpr' }) });
    document.cookie = 'cookieyes-consent=action:no,consent:no,analytics:no';
    analytics.capturePageview('/');
    expect(sdk.opt_in_capturing).not.toHaveBeenCalled();
    expect(sdk.opt_out_capturing).not.toHaveBeenCalled();
  });

  it('switches to cookieless capture when the visitor opts out of analytics', async () => {
    const analytics = await loadAnalytics();
    usNotice();
    document.cookie = 'cookieyes-consent=action:yes,consent:yes,analytics:no,advertisement:no';
    analytics.capturePageview('/');
    expect(sdk.opt_out_capturing).toHaveBeenCalled();
    expect(sdk.register_once).not.toHaveBeenCalled();
  });

  it('stays cookieless until CookieYes reports the law', async () => {
    const analytics = await loadAnalytics();
    Object.assign(window, { getCkyConsent: () => ({ activeLaw: '' }) });
    document.cookie = 'cookieyes-consent=consent:no,analytics:yes,advertisement:yes';
    analytics.capturePageview('/');
    expect(sdk.opt_in_capturing).not.toHaveBeenCalled();
    usNotice();
    analytics.capturePageview('/');
    expect(sdk.opt_in_capturing).toHaveBeenCalledTimes(1);
  });
});

it('preserves attribution when rejection changes to acceptance', async () => {
  const analytics = await loadAnalytics();
  document.cookie = 'cookieyes-consent=action:yes,consent:no,analytics:no';
  analytics.capturePageview('/');
  expect(sdk.register_once).not.toHaveBeenCalled();
  document.cookie = 'cookieyes-consent=action:yes,consent:yes,analytics:yes';
  analytics.capturePageview('/');
  expect(sdk.register_once).toHaveBeenCalledWith({ utm_source: 'google', initial_referring_domain: 'search.example' });
});

it.each(['/meeting-confirmed/', '/MEETING-CONFIRMED', '/book-a-call/', '/r/prospect', '/R/PROSPECT/'])('excludes replay on equivalent booking route %s', async (pathname) => {
  const analytics = await loadAnalytics();
  window.location.pathname = pathname;
  analytics.capturePageview(pathname);
  expect(sdk.startSessionRecording).not.toHaveBeenCalled();
});

it('keeps Google click ids and full UTM attribution for first-touch analysis', async () => {
  const analytics = await loadAnalytics();
  window.location.search = '?gclid=Cj0abc&gbraid=gb1&wbraid=wb1&utm_source=google&utm_medium=cpc&utm_campaign=brand&utm_term=fishbowl&utm_content=ad1&email=private@example.com';
  analytics.capturePageview('/pricing');
  expect(sdk.register_once).toHaveBeenCalledWith({ gclid: 'Cj0abc', gbraid: 'gb1', wbraid: 'wb1', utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'brand', utm_term: 'fishbowl', utm_content: 'ad1', initial_referring_domain: 'search.example' });
  const config = sdk.init.mock.calls[0][1];
  expect(config.cookie_persisted_properties).toEqual(expect.arrayContaining(['gclid', 'gbraid', 'wbraid', 'utm_term', 'utm_content']));
  const result = config.before_send({ event: '$pageview', properties: { route: '/pricing', gclid: 'Cj0abc', utm_term: 'fishbowl', email: 'private@example.com' } });
  expect(result.properties).toMatchObject({ gclid: 'Cj0abc', utm_term: 'fishbowl' });
  expect(result.properties.email).toBeUndefined();
});

it('gives click events the same route-derived page URL as pageviews', async () => {
  const analytics = await loadAnalytics();
  window.location.pathname = '/fishbowl-alternative';
  analytics.captureCta('demo_clicked');
  expect(sdk.capture).toHaveBeenCalledWith('demo_clicked', { route: '/fishbowl-alternative' });
  const filter = sdk.init.mock.calls[0][1].before_send;
  const result = filter({ event: 'demo_clicked', properties: { route: '/fishbowl-alternative', $current_url: 'https://sparkinventory.com/fishbowl-alternative?secret=1' } });
  expect(result.properties).toMatchObject({ $current_url: 'https://sparkinventory.com/fishbowl-alternative', $pathname: '/fishbowl-alternative' });
});

describe('meeting_booked', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    window.location.pathname = '/meeting-confirmed';
    window.location.search = '?source=fishbowl_lp&invitee_full_name=Private%20Person';
    vi.stubGlobal('sessionStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); } });
    (window as unknown as { sessionStorage: Storage }).sessionStorage = globalThis.sessionStorage;
  });
  it('captures one booking per session without invitee details', async () => {
    const analytics = await loadAnalytics();
    analytics.captureMeetingBooked();
    analytics.captureMeetingBooked();
    const bookings = sdk.capture.mock.calls.filter(([name]) => name === 'meeting_booked');
    expect(bookings).toEqual([['meeting_booked', { route: '/meeting-confirmed', booking_source: 'fishbowl_lp' }]]);
    expect(sdk.init.mock.calls[0][1].before_send({ event: 'meeting_booked', properties: { route: '/meeting-confirmed', booking_source: 'demo' } })).not.toBeNull();
  });
  it('counts a booking cookieless before a consent choice, once', async () => {
    const analytics = await loadAnalytics();
    document.cookie = '';
    analytics.captureMeetingBooked();
    document.cookie = 'cookieyes-consent=action:yes,consent:yes,analytics:yes';
    analytics.captureMeetingBooked();
    const bookings = sdk.capture.mock.calls.filter(([name]) => name === 'meeting_booked');
    expect(bookings).toEqual([['meeting_booked', { route: '/meeting-confirmed', booking_source: 'fishbowl_lp' }]]);
  });
});

describe('coverage for bot filtering, channels, scroll depth and web vitals', () => {
  it('reports the browser referrer reduced to its origin, never the full URL', async () => {
    const analytics = await loadAnalytics();
    analytics.capturePageview('/');
    const filter = sdk.init.mock.calls[0][1].before_send;
    // The SDK adds no referrer while save_referrer is off; before_send must.
    const result = filter({ event: '$pageview', properties: { route: '/', $raw_user_agent: 'Mozilla/5.0', $timezone: 'America/Denver' } });
    expect(result.properties).toMatchObject({ $raw_user_agent: 'Mozilla/5.0', $referrer: 'https://search.example/', $referring_domain: 'search.example', $timezone: 'America/Denver', $host: 'sparkinventory.com' });
    const stale = filter({ event: '$pageview', properties: { route: '/', $referrer: 'https://www.google.com/search?q=private', $referring_domain: 'www.google.com' } });
    expect(stale.properties).toMatchObject({ $referrer: 'https://search.example/', $referring_domain: 'search.example' });
  });
  it('reports a visit with no referrer as direct, the way PostHog does', async () => {
    const analytics = await loadAnalytics();
    Object.assign(document, { referrer: '' });
    analytics.capturePageview('/');
    const result = sdk.init.mock.calls[0][1].before_send({ event: '$pageview', properties: { route: '/' } });
    expect(result.properties).toMatchObject({ $referrer: '$direct', $referring_domain: '$direct' });
  });
  it('keeps referrer settings that keep the full referrer out of the cookie', async () => {
    const analytics = await loadAnalytics();
    analytics.capturePageview('/');
    expect(sdk.init.mock.calls[0][1]).toMatchObject({ save_referrer: false, save_campaign_params: false });
  });
  it('enables page leave and web vitals without network timing', async () => {
    const analytics = await loadAnalytics();
    analytics.capturePageview('/');
    expect(sdk.init.mock.calls[0][1]).toMatchObject({ capture_pageleave: true, capture_performance: { web_vitals: true, network_timing: false } });
  });
  it('labels page leave with a route and redacts the previous path', async () => {
    const analytics = await loadAnalytics();
    analytics.capturePageview('/');
    const filter = sdk.init.mock.calls[0][1].before_send;
    const result = filter({ event: '$pageleave', properties: { $current_url: 'https://sparkinventory.com/r/private-prospect?x=1', $prev_pageview_pathname: '/r/private-prospect', $prev_pageview_max_scroll_percentage: 0.8, $prev_pageview_duration: 12 } });
    expect(result.properties).toMatchObject({ route: '/r/:slug', $prev_pageview_pathname: '/r/:slug', $prev_pageview_max_scroll_percentage: 0.8, $prev_pageview_duration: 12, $current_url: 'https://sparkinventory.com/r/:slug' });
  });
  it('keeps web vitals values but not their attribution objects', async () => {
    const analytics = await loadAnalytics();
    analytics.capturePageview('/');
    const filter = sdk.init.mock.calls[0][1].before_send;
    const result = filter({ event: '$web_vitals', properties: { $current_url: 'https://sparkinventory.com/pricing?gclid=x', $web_vitals_LCP_value: 2100, $web_vitals_LCP_event: { attribution: { element: 'div.private' } } } });
    expect(result.properties).toMatchObject({ route: '/pricing', $web_vitals_LCP_value: 2100 });
    expect(result.properties.$web_vitals_LCP_event).toBeUndefined();
  });
  it('reports campaign values only on the page whose URL carries them', async () => {
    const analytics = await loadAnalytics();
    window.location.search = '';
    analytics.capturePageview('/pricing');
    const filter = sdk.init.mock.calls[0][1].before_send;
    const result = filter({ event: '$pageview', properties: { route: '/pricing', gclid: 'old-click', utm_source: 'google', initial_referring_domain: 'www.google.com' } });
    expect(result.properties.gclid).toBeUndefined();
    expect(result.properties.utm_source).toBeUndefined();
    expect(result.properties.initial_referring_domain).toBe('www.google.com');
  });
  it('reports a new ad click instead of the stored first-touch one', async () => {
    const analytics = await loadAnalytics();
    window.location.search = '?gclid=second-click';
    analytics.capturePageview('/pricing');
    const filter = sdk.init.mock.calls[0][1].before_send;
    const result = filter({ event: '$pageview', properties: { route: '/pricing', gclid: 'first-click', utm_source: 'google' } });
    expect(result.properties.gclid).toBe('second-click');
    expect(result.properties.utm_source).toBeUndefined();
  });
  it('keeps what the cookieless hash needs and drops engagement events after rejection', async () => {
    const analytics = await loadAnalytics();
    document.cookie = 'cookieyes-consent=action:yes,consent:no,analytics:no';
    analytics.capturePageview('/');
    const filter = sdk.init.mock.calls[0][1].before_send;
    const result = filter({ event: '$pageview', properties: { route: '/', $cookieless_mode: true, $raw_user_agent: 'Mozilla/5.0', $timezone: 'Europe/Berlin', $browser: 'Chrome' } });
    // The referrer stays so PostHog can give cookieless sessions a channel.
    expect(result.properties).toMatchObject({ distinct_id: '$posthog_cookieless', $cookieless_mode: true, $raw_user_agent: 'Mozilla/5.0', $timezone: 'Europe/Berlin', $host: 'sparkinventory.com', $referrer: 'https://search.example/', $referring_domain: 'search.example', utm_source: 'google' });
    expect(result.properties.$browser).toBeUndefined();
    expect(filter({ event: '$pageleave', properties: { $cookieless_mode: true } })).toBeNull();
    expect(filter({ event: '$web_vitals', properties: { $cookieless_mode: true } })).toBeNull();
  });
  it('lets a team device opt out with spark_internal and back in', async () => {
    const store = new Map<string, string>();
    (window as unknown as { localStorage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> }).localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { store.set(k, v); }, removeItem: (k) => { store.delete(k); } };
    const analytics = await loadAnalytics();
    window.location.search = '?spark_internal=1';
    analytics.capturePageview('/');
    const filter = sdk.init.mock.calls[0][1].before_send;
    expect(filter({ event: '$pageview', properties: { route: '/' } })).toBeNull();
    expect(sdk.startSessionRecording).not.toHaveBeenCalled();
    window.location.search = '';
    expect(filter({ event: '$pageview', properties: { route: '/' } })).toBeNull();
    window.location.search = '?spark_internal=0';
    expect(filter({ event: '$pageview', properties: { route: '/' } })).not.toBeNull();
  });
  it('labels Soro articles by slug instead of /404', async () => {
    const analytics = await loadAnalytics();
    expect(analytics.analyticsRoute('/blog/purchase-order-approval-workflow/')).toBe('/blog/purchase-order-approval-workflow');
    expect(analytics.analyticsRoute('/blog/')).toBe('/blog');
    expect(analytics.analyticsRoute('/blog/Bad_Slug/')).toBe('/404');
    expect(analytics.analyticsRoute('/blog/a/b/')).toBe('/404');
  });
});

describe('page not found', () => {
  it('reports the missing path and referrer, without the query string', async () => {
    const analytics = await loadAnalytics();
    window.location.pathname = '/old-pricing-page/';
    window.location.search = '?utm_source=facebook&utm_content=oct30_fb&email=private@example.com';
    analytics.capturePageNotFound(window.location.pathname);
    expect(sdk.capture).toHaveBeenCalledWith('page_not_found', { route: '/404', missing_path: '/old-pricing-page/' });
    const filter = sdk.init.mock.calls[0][1].before_send;
    const result = filter({ event: 'page_not_found', properties: { route: '/404', missing_path: '/old-pricing-page/' } });
    expect(result.properties).toMatchObject({ route: '/404', missing_path: '/old-pricing-page/', utm_source: 'facebook', utm_content: 'oct30_fb', $referrer: 'https://search.example/', $current_url: 'https://sparkinventory.com/404' });
    expect(JSON.stringify(result)).not.toContain('private@example.com');
  });
  it('is sent cookieless too, so visitors who have not chosen are counted', async () => {
    const analytics = await loadAnalytics();
    document.cookie = '';
    analytics.capturePageNotFound('/missing/');
    const filter = sdk.init.mock.calls[0][1].before_send;
    const result = filter({ event: 'page_not_found', properties: { route: '/404', missing_path: '/missing/', $cookieless_mode: true, $raw_user_agent: 'Mozilla/5.0' } });
    expect(result.properties).toMatchObject({ distinct_id: '$posthog_cookieless', missing_path: '/missing/', $referring_domain: 'search.example' });
  });
});

describe('AI assistant install tracking', () => {
  const origin = 'https://sparkinventory.com';
  it('maps install and connect links to the assistant they are for', async () => {
    const { ctaForLink } = await import('./analytics');
    expect(ctaForLink(new URL('https://chatgpt.com/plugins/plugin_asdk_app_x'), origin)).toEqual({ event: 'assistant_install_clicked', assistant: 'chatgpt' });
    expect(ctaForLink(new URL('https://sparkinventory.com/chatgpt-inventory-management/#claude'), origin)).toEqual({ event: 'assistant_install_clicked', assistant: 'claude' });
    expect(ctaForLink(new URL('https://app.sparkinventory.com/sign-up?ref=chatgpt.com'), origin)).toEqual({ event: 'signup_clicked' });
    expect(ctaForLink(new URL('https://calendly.com/spark/demo'), origin)).toEqual({ event: 'demo_clicked' });
    expect(ctaForLink(new URL('https://sparkinventory.com/pricing/'), origin)).toBeUndefined();
    expect(ctaForLink(new URL('https://chatgpt.com/'), origin)).toBeUndefined();
  });
  it('sends the assistant with the click, including on cookieless visits', async () => {
    const analytics = await loadAnalytics();
    window.location.pathname = '/chatgpt-inventory-management';
    analytics.captureCta('mcp_url_copied', 'claude');
    expect(sdk.capture).toHaveBeenCalledWith('mcp_url_copied', { route: '/chatgpt-inventory-management', assistant: 'claude' });
    const filter = sdk.init.mock.calls[0][1].before_send;
    expect(filter({ event: 'assistant_install_clicked', properties: { route: '/chatgpt-inventory-management', assistant: 'chatgpt' } }).properties.assistant).toBe('chatgpt');
    document.cookie = '';
    expect(filter({ event: 'mcp_url_copied', properties: { route: '/chatgpt-inventory-management', assistant: 'claude', $cookieless_mode: true } }).properties.assistant).toBe('claude');
  });
});

describe('webinar signup failures', () => {
  it('reports why a registration was refused, scrubbing emails, including on cookieless visits', async () => {
    const analytics = await loadAnalytics();
    window.location.pathname = '/chew-on-this-webinar/';
    analytics.captureSignupFailed({ reason: 'invalid', status: 400, serverCode: 'password_rejected', serverMessage: 'ana@brand.com needs a longer password.' });
    const properties = { route: '/chew-on-this-webinar', reason: 'invalid', status: 400, server_code: 'password_rejected', server_message: '[email] needs a longer password.' };
    expect(sdk.capture).toHaveBeenCalledWith('signup_failed', properties);
    const filter = sdk.init.mock.calls[0][1].before_send;
    expect(filter({ event: 'signup_failed', properties })?.properties).toMatchObject(properties);
    document.cookie = '';
    expect(filter({ event: 'signup_failed', properties: { ...properties, $cookieless_mode: true } })?.properties).toMatchObject(properties);
  });
});

describe('ChatGPT ad page', () => {
  it('reports the example answer as seen on the ad route, including on cookieless visits', async () => {
    const analytics = await loadAnalytics();
    window.location.pathname = '/reorder-in-chatgpt/';
    analytics.captureExampleAnswerViewed();
    expect(sdk.capture).toHaveBeenCalledWith('example_answer_viewed', { route: '/reorder-in-chatgpt' });
    const filter = sdk.init.mock.calls[0][1].before_send;
    expect(filter({ event: 'example_answer_viewed', properties: { route: '/reorder-in-chatgpt' } })?.properties.route).toBe('/reorder-in-chatgpt');
    document.cookie = '';
    const cookieless = filter({ event: 'example_answer_viewed', properties: { route: '/reorder-in-chatgpt', $cookieless_mode: true } });
    expect(cookieless?.properties).toMatchObject({ route: '/reorder-in-chatgpt', distinct_id: '$posthog_cookieless' });
  });
  it('keeps the ad page out of search', async () => {
    const { findRouteMeta } = await import('./seo/routeMeta');
    expect(findRouteMeta('/reorder-in-chatgpt')?.noindex).toBe(true);
    expect(findRouteMeta('/chatgpt-inventory-management')?.noindex).toBeFalsy();
  });
});

describe('waiting for CookieYes before the first capture', () => {
  async function importBeforeCookieYes() {
    vi.useFakeTimers();
    // The page has already painted, so the SDK load itself is not held.
    vi.stubGlobal('performance', { getEntriesByName: () => [{}] });
    const listeners = new Map<string, () => void>();
    document.cookie = '';
    Object.assign(window, { getCkyConsent: () => ({ activeLaw: '' }), addEventListener: vi.fn() });
    Object.assign(document, {
      visibilityState: 'visible',
      addEventListener: vi.fn((type: string, listener: () => void) => { listeners.set(type, listener); }),
      removeEventListener: vi.fn(),
    });
    const analytics = await import('./analytics');
    void analytics.loadAnalyticsSdk();
    await vi.dynamicImportSettled();
    return { analytics, listeners };
  }
  afterEach(() => { vi.useRealTimers(); });

  it('sends the first pageview with cookies once the US banner loads', async () => {
    const { analytics, listeners } = await importBeforeCookieYes();
    analytics.capturePageview('/reorder-in-chatgpt');
    expect(sdk.init).not.toHaveBeenCalled();
    Object.assign(window, { getCkyConsent: () => ({ activeLaw: 'ccpa' }) });
    listeners.get('cookieyes_banner_load')?.();
    expect(sdk.opt_in_capturing).toHaveBeenCalled();
    expect(sdk.opt_in_capturing.mock.invocationCallOrder[0]).toBeLessThan(sdk.capture.mock.invocationCallOrder[0]);
    expect(sdk.capture).toHaveBeenCalledWith('$pageview', { route: '/reorder-in-chatgpt' });
  });

  it('stops waiting after the timeout and stays cookieless', async () => {
    const { analytics } = await importBeforeCookieYes();
    analytics.capturePageview('/');
    vi.advanceTimersByTime(2500);
    expect(sdk.capture).toHaveBeenCalledWith('$pageview', { route: '/' });
    expect(sdk.opt_in_capturing).not.toHaveBeenCalled();
  });

  it('does not hold a CTA click', async () => {
    const { analytics } = await importBeforeCookieYes();
    analytics.capturePageview('/');
    analytics.captureCta('assistant_install_clicked', 'chatgpt');
    expect(sdk.capture.mock.calls).toEqual([['$pageview', { route: '/' }], ['assistant_install_clicked', { route: '/', assistant: 'chatgpt' }]]);
  });

  it('starts when the tab is hidden', async () => {
    const { analytics, listeners } = await importBeforeCookieYes();
    analytics.capturePageview('/');
    Object.assign(document, { visibilityState: 'hidden' });
    listeners.get('visibilitychange')?.();
    expect(sdk.capture).toHaveBeenCalledWith('$pageview', { route: '/' });
  });
});

describe('integrations detail drawer', () => {
  it('reports drawer events with connector slugs and the page the visitor came from, including on cookieless visits', async () => {
    const analytics = await loadAnalytics();
    analytics.notePageRoute('/zoho-inventory-alternative/');
    analytics.notePageRoute('/integrations/');
    window.location.pathname = '/integrations/';
    analytics.captureIntegrationEvent('integration_viewed', { integration: 'xero', category: 'accounting' });
    expect(sdk.capture).toHaveBeenCalledWith('integration_viewed', { route: '/integrations', integration: 'xero', category: 'accounting', source_page: '/zoho-inventory-alternative' });
    analytics.captureIntegrationEvent('integration_drawer_signup_clicked', { integration: 'xero', stack: ['shopify', 'shipstation'] });
    const properties = { route: '/integrations', integration: 'xero', stack: 'shopify,shipstation' };
    expect(sdk.capture).toHaveBeenCalledWith('integration_drawer_signup_clicked', properties);
    const filter = sdk.init.mock.calls[0][1].before_send;
    expect(filter({ event: 'integration_drawer_signup_clicked', properties })?.properties).toMatchObject(properties);
    document.cookie = '';
    expect(filter({ event: 'integration_drawer_signup_clicked', properties: { ...properties, $cookieless_mode: true } })?.properties).toMatchObject(properties);
  });
});

describe('pricing band selection', () => {
  it('reports the picked revenue band, including on cookieless visits', async () => {
    const analytics = await loadAnalytics();
    window.location.pathname = '/pricing/';
    analytics.capturePricingBandSelected('under_150k');
    const properties = { route: '/pricing', revenue_band: 'under_150k' };
    expect(sdk.capture).toHaveBeenCalledWith('pricing_band_selected', properties);
    const filter = sdk.init.mock.calls[0][1].before_send;
    expect(filter({ event: 'pricing_band_selected', properties })?.properties).toMatchObject(properties);
    document.cookie = '';
    expect(filter({ event: 'pricing_band_selected', properties: { ...properties, $cookieless_mode: true } })?.properties).toMatchObject(properties);
  });
});
