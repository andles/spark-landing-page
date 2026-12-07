/**
 * "Get onboarding help" on the /integrations detail drawer.
 *
 * Posted to Netlify Forms as `integration-onboarding-request`, the same mechanism the Book Demo form
 * uses. Netlify only accepts a form it found in static HTML at deploy time, so index.html keeps a
 * hidden copy with the same fields (covered by integrationOnboardingRequest.test.ts). Submissions are
 * stored in the Netlify dashboard under Forms; nobody is emailed unless a form notification is
 * set up there. Someone on the team follows up by hand; nothing is sent automatically.
 */
export const INTEGRATION_ONBOARDING_FORM_NAME = 'integration-onboarding-request';

export const INTEGRATION_ONBOARDING_FIELDS = ['email', 'integration', 'stack', 'other_tools', 'bot-field'] as const;

export interface IntegrationOnboardingRequest {
  email: string;
  /** Slug of the connector the drawer is showing. */
  integration: string;
  /** Slugs of the other live connectors the visitor picked. */
  stack: string[];
  /** What the visitor typed under "Something else", if anything. */
  otherTools: string;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function integrationOnboardingBody(request: IntegrationOnboardingRequest): string {
  return new URLSearchParams({
    'form-name': INTEGRATION_ONBOARDING_FORM_NAME,
    email: request.email.trim(),
    integration: request.integration,
    stack: request.stack.join(','),
    other_tools: request.otherTools.trim().slice(0, 300),
    'bot-field': '',
  }).toString();
}

/** True when Netlify accepted the submission. */
export async function submitIntegrationOnboardingRequest(
  request: IntegrationOnboardingRequest,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  try {
    const res = await fetchImpl('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: integrationOnboardingBody(request),
    });
    return res.ok;
  } catch {
    return false;
  }
}
