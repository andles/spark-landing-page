import { describe, expect, it } from 'vitest';
import {
  ANNUAL_DISCOUNT_PERCENT,
  DEFAULT_PAID_BAND_ID,
  STANDARD_ANNUAL_DISCOUNT_PERCENT,
  freeRevenueBand,
  includedFeatureGroups,
  paidRevenueBands,
  pricingFaqs,
  revenueBands,
  threePlCallout,
  trialLifecycleSteps,
  type SignupPlanSlug,
} from './pricingData';
import { buildBandCtaHref, withSignupIntent } from './ctaLinks';
import { findRouteMeta } from '../seo/routeMeta';
import pricingDataRaw from './pricingData.ts?raw';
import homeFaqsRaw from './homeFaqs.ts?raw';
import campaignFaqsRaw from './campaignFaqs.ts?raw';
import alternativesDataRaw from './competitors/alternativesData.ts?raw';
import competitorDataRaw from './competitors/competitorData.ts?raw';
import agencyPricingSectionRaw from './AgencyPricingSection.tsx?raw';
import pricingPageRaw from '../pages/PricingPage.tsx?raw';

const ALLOWLISTED_PLANS: readonly SignupPlanSlug[] = [
  'free',
  '250k_1m',
  '1m_2m',
  '2m_5m',
  '5m_10m',
  '10m_20m',
  '20m_40m',
  '40m_plus',
  'custom',
];

describe('revenue-tiered pricingData', () => {
  it('defines all 8 revenue bands in ascending order with unique 1-to-1 signupPlan slugs', () => {
    expect(revenueBands.map((band) => [band.id, band.price, band.period, band.signupPlan])).toEqual([
      ['under_250k', '$0', '/mo', 'free'],
      ['250k_1m', '$149', '/mo', '250k_1m'],
      ['1m_2m', '$249', '/mo', '1m_2m'],
      ['2m_5m', '$399', '/mo', '2m_5m'],
      ['5m_10m', '$599', '/mo', '5m_10m'],
      ['10m_20m', '$1,099', '/mo', '10m_20m'],
      ['20m_40m', '$1,999', '/mo', '20m_40m'],
      ['40m_plus', "Let's talk", undefined, '40m_plus'],
    ]);

    const signupPlans = revenueBands.map((band) => band.signupPlan);
    expect(new Set(signupPlans).size).toBe(revenueBands.length);

    expect(freeRevenueBand.id).toBe('under_250k');
    expect(freeRevenueBand.isFree).toBe(true);
    expect(paidRevenueBands).toHaveLength(7);
    expect(DEFAULT_PAID_BAND_ID).toBe('2m_5m');
    expect(paidRevenueBands.some((band) => band.id === DEFAULT_PAID_BAND_ID && band.popular)).toBe(true);

    for (const band of revenueBands) {
      expect(ALLOWLISTED_PLANS).toContain(band.signupPlan);
    }
  });

  it('computes the limited-time 30% annual discount (from 20%) across all self-serve paid bands', () => {
    expect(STANDARD_ANNUAL_DISCOUNT_PERCENT).toBe(20);
    expect(ANNUAL_DISCOUNT_PERCENT).toBe(30);

    const selfServePaid = paidRevenueBands.filter((band) => band.ctaKind === 'signup');
    expect(selfServePaid).toHaveLength(6);

    for (const band of selfServePaid) {
      expect(band.numericPrice).toBeDefined();
      expect(band.annualNumericPrice).toBe(Math.round(band.numericPrice! * 0.7));
      expect(band.annualTotal).toBe(`$${(band.annualNumericPrice! * 12).toLocaleString('en-US')}`);
      expect(band.annualSavings).toBe(
        `$${((band.numericPrice! - band.annualNumericPrice!) * 12).toLocaleString('en-US')}`,
      );
    }
  });

  it('keeps Sparki limited on Free and includes full capabilities, onboarding, and priority support on all paid bands', () => {
    expect(freeRevenueBand.sparkiAccess.toLowerCase()).toContain('limited');
    for (const band of paidRevenueBands) {
      expect(band.sparkiAccess.toLowerCase()).toContain('full sparki');
      expect(band.sparkiAccess.toLowerCase()).toContain('text with sparki');
      if (band.ctaKind === 'signup') {
        expect(band.onboarding.toLowerCase()).toContain('guided onboarding');
        expect(band.support.toLowerCase()).toContain('priority support');
      }
    }
  });

  it('includes shared feature groups and 3PL callout without legacy gating', () => {
    expect(includedFeatureGroups).toHaveLength(6);
    expect(threePlCallout.signupPlan).toBe('custom');
    expect(threePlCallout.exploreHref).toBe('/3pl/');
    expect(pricingFaqs.length).toBeGreaterThanOrEqual(8);
  });

  it('defines the 3-step cardless 14-day trial lifecycle with day-15 rollover or pause', () => {
    expect(trialLifecycleSteps).toHaveLength(3);
    const combined = trialLifecycleSteps
      .map((step) => `${step.title} ${step.description}`)
      .join(' ')
      .toLowerCase();
    expect(combined).toContain('no credit card');
    expect(combined).toContain('calculates');
    expect(combined).toContain('$250k');
    expect(combined).toContain('pause');
  });
});

describe('withSignupIntent and buildBandCtaHref', () => {
  it('preserves attribution params and sets plan, revenue_band, and billing', () => {
    const url = withSignupIntent('https://app.sparkinventory.com/sign-up?source=pricing_page&utm_source=google', {
      plan: '2m_5m',
      revenueBand: '2m_5m',
      billing: 'annual',
    });
    const parsed = new URL(url);
    expect(parsed.searchParams.get('source')).toBe('pricing_page');
    expect(parsed.searchParams.get('utm_source')).toBe('google');
    expect(parsed.searchParams.get('plan')).toBe('2m_5m');
    expect(parsed.searchParams.get('revenue_band')).toBe('2m_5m');
    expect(parsed.searchParams.get('billing')).toBe('annual');
  });

  it('omits revenue_band and billing when not provided', () => {
    const url = withSignupIntent('https://app.sparkinventory.com/sign-up', { plan: 'custom' });
    const parsed = new URL(url);
    expect(parsed.searchParams.get('plan')).toBe('custom');
    expect(parsed.searchParams.get('revenue_band')).toBeNull();
    expect(parsed.searchParams.get('billing')).toBeNull();
  });

  it('builds exact app signup URLs for self-serve bands and /contact/ intent for 40m_plus across billing cycles', () => {
    const baseSignup = 'https://app.sparkinventory.com/sign-up?source=pricing_page&utm_source=google';

    for (const cycle of ['monthly', 'annual'] as const) {
      for (const band of revenueBands) {
        const href = buildBandCtaHref(band, baseSignup, cycle);
        if (band.ctaKind === 'contact') {
          expect(href.startsWith('/contact/?')).toBe(true);
          const parsed = new URL(href, 'https://sparkinventory.com');
          expect(parsed.pathname).toBe('/contact/');
          expect(parsed.searchParams.get('plan')).toBe('40m_plus');
          expect(parsed.searchParams.get('revenue_band')).toBe('40m_plus');
          expect(parsed.searchParams.get('source')).toBe('pricing_page');
          expect(parsed.searchParams.get('utm_source')).toBe('google');
        } else {
          const parsed = new URL(href);
          expect(parsed.origin + parsed.pathname).toBe('https://app.sparkinventory.com/sign-up');
          expect(parsed.searchParams.get('plan')).toBe(band.signupPlan);
          expect(parsed.searchParams.get('revenue_band')).toBe(band.id);
          expect(parsed.searchParams.get('billing')).toBe(cycle);
          expect(parsed.searchParams.get('source')).toBe('pricing_page');
          expect(parsed.searchParams.get('utm_source')).toBe('google');
        }
      }
    }
  });
});

describe('/pricing routeMeta structured data', () => {
  it('publishes updated AggregateOffer range for $0 to $1,999 across 7 priced tiers', () => {
    const meta = findRouteMeta('/pricing');
    expect(meta).toBeDefined();
    const product = meta?.schema?.find((entry) => entry['@type'] === 'Product') as
      | { offers?: { lowPrice?: string; highPrice?: string; offerCount?: string } }
      | undefined;
    expect(product?.offers).toMatchObject({
      lowPrice: '0',
      highPrice: '1999',
      offerCount: '7',
    });
  });
});

describe('writing style compliance', () => {
  it('contains zero em dashes across pricing, FAQ, and competitor copy files', () => {
    const sources: Record<string, string> = {
      'src/agency/pricingData.ts': pricingDataRaw,
      'src/agency/homeFaqs.ts': homeFaqsRaw,
      'src/agency/campaignFaqs.ts': campaignFaqsRaw,
      'src/agency/competitors/alternativesData.ts': alternativesDataRaw,
      'src/agency/competitors/competitorData.ts': competitorDataRaw,
      'src/agency/AgencyPricingSection.tsx': agencyPricingSectionRaw,
      'src/pages/PricingPage.tsx': pricingPageRaw,
    };
    for (const [relPath, content] of Object.entries(sources)) {
      expect(content, `${relPath} must not contain em dashes`).not.toContain('\u2014');
    }
  });
});
