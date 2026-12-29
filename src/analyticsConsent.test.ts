import { afterEach, describe, expect, it, vi } from 'vitest';
import { getAnalyticsConsent } from './analyticsConsent';

const undecided = 'cookieyes-consent=consentid:a,consent:no,action:,necessary:yes,analytics:yes,advertisement:yes';
const undecidedOff = 'cookieyes-consent=consentid:a,consent:no,action:,necessary:yes,analytics:no,advertisement:no';
const accepted = 'cookieyes-consent=consentid:a,consent:yes,action:yes,necessary:yes,analytics:yes,advertisement:yes';
const optedOut = 'cookieyes-consent=consentid:a,consent:yes,action:yes,necessary:yes,analytics:no,advertisement:no';
const malformed = 'cookieyes-consent=%E0%A4%A';

function consentFor(law: string, ...cookies: string[]) {
  vi.stubGlobal('document', { cookie: ['_ga=1', ...cookies, 'other=2'].join('; ') });
  vi.stubGlobal('window', { getCkyConsent: () => ({ activeLaw: law }) });
  vi.stubGlobal('navigator', {});
  return getAnalyticsConsent();
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('analytics consent with one CookieYes cookie', () => {
  it.each([
    ['ccpa', undecided, 'accepted'],
    ['ccpa', undecidedOff, 'accepted'],
    ['ccpa', accepted, 'accepted'],
    ['ccpa', optedOut, 'rejected'],
    ['ccpa', malformed, 'accepted'],
    ['gdpr', undecided, 'pending'],
    ['gdpr', undecidedOff, 'pending'],
    ['gdpr', accepted, 'accepted'],
    ['gdpr', optedOut, 'rejected'],
    ['gdpr', malformed, 'pending'],
    ['', undecided, 'pending'],
  ])('under law "%s" reads %s as %s', (law, cookie, expected) => {
    expect(consentFor(law, cookie)).toBe(expected);
  });

  it('keeps the default for a visitor without a cookie', () => {
    expect(consentFor('ccpa')).toBe('accepted');
    expect(consentFor('gdpr')).toBe('pending');
  });
});

// Subdomain consent sharing leaves the earlier single-host cookie beside the
// shared one, and nothing in document.cookie tells the two apart.
describe('analytics consent with an earlier cookie beside the shared one', () => {
  it.each(['ccpa', 'gdpr'])('honors a recorded opt-out over a recorded accept, in either order (%s)', (law) => {
    expect(consentFor(law, accepted, optedOut)).toBe('rejected');
    expect(consentFor(law, optedOut, accepted)).toBe('rejected');
  });

  it.each(['ccpa', 'gdpr'])('keeps an accept recorded in both cookies (%s)', (law) => {
    expect(consentFor(law, accepted, accepted)).toBe('accepted');
  });

  it.each(['ccpa', 'gdpr'])('keeps a recorded choice over a cookie without one, in either order (%s)', (law) => {
    expect(consentFor(law, undecided, optedOut)).toBe('rejected');
    expect(consentFor(law, optedOut, undecided)).toBe('rejected');
    expect(consentFor(law, undecidedOff, accepted)).toBe('accepted');
    expect(consentFor(law, accepted, undecidedOff)).toBe('accepted');
  });

  it('keeps the default of each law while neither cookie records a choice', () => {
    expect(consentFor('ccpa', undecided, undecidedOff)).toBe('accepted');
    expect(consentFor('gdpr', undecided, undecidedOff)).toBe('pending');
  });

  it('ignores a malformed cookie beside a recorded opt-out', () => {
    expect(consentFor('ccpa', malformed, optedOut)).toBe('rejected');
    expect(consentFor('ccpa', optedOut, malformed)).toBe('rejected');
  });
});
