/**
 * "Get the setup guide by email" on the /integrations detail drawer.
 *
 * Posted to Netlify Forms as `integration-guide-request`, the same mechanism the Book Demo form
 * uses. Netlify only accepts a form it found in static HTML at deploy time, so index.html keeps a
 * hidden copy with the same fields (covered by integrationGuideRequest.test.ts). Submissions are
 * stored in the Netlify dashboard under Forms; nobody is emailed unless a form notification is
 * set up there. No guide is sent automatically.
 */
export const INTEGRATION_GUIDE_FORM_NAME = 'integration-guide-request';

export const INTEGRATION_GUIDE_FIELDS = ['email', 'integration', 'stack', 'other_tools', 'bot-field'] as const;

export interface IntegrationGuideRequest {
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

export function integrationGuideBody(request: IntegrationGuideRequest): string {
  return new URLSearchParams({
    'form-name': INTEGRATION_GUIDE_FORM_NAME,
    email: request.email.trim(),
    integration: request.integration,
    stack: request.stack.join(','),
    other_tools: request.otherTools.trim().slice(0, 300),
    'bot-field': '',
  }).toString();
}

/** True when Netlify accepted the submission. */
export async function submitIntegrationGuideRequest(
  request: IntegrationGuideRequest,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  try {
    const res = await fetchImpl('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: integrationGuideBody(request),
    });
    return res.ok;
  } catch {
    return false;
  }
}
