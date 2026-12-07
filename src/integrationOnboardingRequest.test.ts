import { describe, expect, it, vi } from 'vitest';
import html from '../index.html?raw';
import {
  INTEGRATION_ONBOARDING_FIELDS,
  INTEGRATION_ONBOARDING_FORM_NAME,
  integrationOnboardingBody,
  isValidEmail,
  submitIntegrationOnboardingRequest,
} from './integrationOnboardingRequest';

const request = { email: ' ana@brand.com ', integration: 'xero', stack: ['shopify', 'shipstation'], otherTools: ' NetSuite ' };

describe('integration onboarding request', () => {
  it('is declared in static HTML with the fields the drawer posts, so Netlify registers it', () => {
    const start = html.indexOf(`<form name="${INTEGRATION_ONBOARDING_FORM_NAME}" data-netlify="true"`);
    expect(start).toBeGreaterThan(-1);
    const form = html.slice(start, html.indexOf('</form>', start));
    const names = [...form.matchAll(/<input\b[^>]*\bname="([^"]+)"/g)].map((match) => match[1]).sort();
    expect(names).toEqual([...INTEGRATION_ONBOARDING_FIELDS].sort());
    const posted = [...new URLSearchParams(integrationOnboardingBody(request)).keys()].filter((key) => key !== 'form-name').sort();
    expect(posted).toEqual(names);
  });

  it('posts a trimmed, url-encoded body', () => {
    const body = new URLSearchParams(integrationOnboardingBody(request));
    expect(body.get('form-name')).toBe(INTEGRATION_ONBOARDING_FORM_NAME);
    expect(body.get('email')).toBe('ana@brand.com');
    expect(body.get('stack')).toBe('shopify,shipstation');
    expect(body.get('other_tools')).toBe('NetSuite');
  });

  it('reports failure when Netlify refuses or the network fails', async () => {
    expect(await submitIntegrationOnboardingRequest(request, vi.fn().mockResolvedValue({ ok: true }) as unknown as typeof fetch)).toBe(true);
    expect(await submitIntegrationOnboardingRequest(request, vi.fn().mockResolvedValue({ ok: false }) as unknown as typeof fetch)).toBe(false);
    expect(await submitIntegrationOnboardingRequest(request, vi.fn().mockRejectedValue(new Error('offline')) as unknown as typeof fetch)).toBe(false);
  });

  it('checks emails', () => {
    expect(isValidEmail('ana@brand.com')).toBe(true);
    expect(isValidEmail('ana@brand')).toBe(false);
  });
});
