// Data privacy commitments shown on the homepage and /security/.
// Every line here must be backed by the Privacy Policy (src/pages/PrivacyPolicyPage.tsx).
// If the policy changes, update this file in the same pull request.

export const privacyHighlights = [
  'Never sold or shared with advertisers',
  'Anonymized before AI, never used for training',
  'Encrypted in transit and at rest',
] as const;

export const sparkDoes = [
  'Uses your data to forecast demand, plan stock, and draft orders for you',
  'Anonymizes personal information before anything is sent to an AI model',
  'Encrypts it with TLS in transit and encryption at rest',
  'Limits access with role-based controls and audit logging',
  'Waits for your approval before sending any email through your Gmail',
  'Deletes your data within 30 days when you close your account',
] as const;

export const sparkNever = [
  "Sells your data or your customers' personal information",
  'Gives workspace or Shopify customer data to advertising partners',
  'Sends names, emails, phone numbers, or addresses to an AI model',
  'Uses your data to train AI foundation models',
  'Stores or uploads camera frames when you scan barcodes',
  'Reads your sent mail, drafts, spam, or trash',
] as const;
