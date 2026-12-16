export type PricingCtaKind = 'signup' | 'contact';
export type BillingCycle = 'monthly' | 'annual';
export const STANDARD_ANNUAL_DISCOUNT_PERCENT = 20;
export const ANNUAL_DISCOUNT_PERCENT = 30;
export type SignupPlanSlug =
  | 'free'
  | '250k_1m'
  | '1m_2m'
  | '2m_5m'
  | '5m_10m'
  | '10m_20m'
  | '20m_40m'
  | '40m_plus'
  | 'custom';
export type RevenueBandId =
  | 'under_250k'
  | '250k_1m'
  | '1m_2m'
  | '2m_5m'
  | '5m_10m'
  | '10m_20m'
  | '20m_40m'
  | '40m_plus';

export interface RevenueBand {
  id: RevenueBandId;
  label: string;
  shortLabel: string;
  price: string;
  numericPrice?: number;
  annualPrice?: string;
  annualNumericPrice?: number;
  annualTotal?: string;
  annualSavings?: string;
  period?: string;
  isFree?: boolean;
  popular?: boolean;
  sparkiAccess: string;
  support: string;
  onboarding: string;
  trialLabel: string;
  ctaLabel: string;
  ctaKind: PricingCtaKind;
  signupPlan: SignupPlanSlug;
}

export interface SharedFeatureGroup {
  title: string;
  description: string;
  items: string[];
}

export interface ThreePlPlanCallout {
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  signupPlan: SignupPlanSlug;
  exploreHref: string;
  exploreLabel: string;
  signupNote: string;
}

export interface TrialLifecycleStep {
  step: string;
  timing: string;
  title: string;
  description: string;
}

export const trialLifecycleSteps: readonly TrialLifecycleStep[] = [
  {
    step: '01',
    timing: 'Day 1',
    title: 'Start 14 days free, no card',
    description:
      'Everyone drops straight into full Spark and full Sparki AI for 14 days with no credit card upfront.',
  },
  {
    step: '02',
    timing: 'Days 1 to 14',
    title: 'Spark calculates your tier',
    description:
      'Connect your sales channels and Spark measures your trailing 12-month revenue band automatically.',
  },
  {
    step: '03',
    timing: 'Day 15',
    title: 'Stay free or add a card',
    description:
      'Under $150K rolls onto Free ($0/mo, limited Sparki) automatically. Over $150K, add a card for your matched plan or pause cleanly.',
  },
] as const;

// The ids `under_250k` and `250k_1m` predate the $150K free limit. They are the band and plan
// slugs the app stores and reads from /sign-up links, so they stay as they are; the labels carry
// the real threshold.
export const revenueBands: readonly RevenueBand[] = [
  {
    id: 'under_250k',
    label: 'Under $150K',
    shortLabel: '<$150K',
    price: '$0',
    numericPrice: 0,
    annualPrice: '$0',
    annualNumericPrice: 0,
    period: '/mo',
    isFree: true,
    sparkiAccess: 'Limited monthly Sparki allowance',
    support: 'Community + Sparki',
    onboarding: 'Self-serve + agent import',
    trialLabel: '14-day full trial, then $0/mo ongoing (no card)',
    ctaLabel: 'Start 14-day free trial',
    ctaKind: 'signup',
    signupPlan: 'free',
  },
  {
    id: '250k_1m',
    label: '$150K - $1M',
    shortLabel: '$150K-$1M',
    price: '$149',
    numericPrice: 149,
    annualPrice: '$104',
    annualNumericPrice: 104,
    annualTotal: '$1,248',
    annualSavings: '$540',
    period: '/mo',
    sparkiAccess: 'Full Sparki AI + Text with Sparki',
    support: 'Priority support + Sparki',
    onboarding: 'Guided onboarding + agent import',
    trialLabel: '14-day free trial · No card required',
    ctaLabel: 'Start 14-day free trial',
    ctaKind: 'signup',
    signupPlan: '250k_1m',
  },
  {
    id: '1m_2m',
    label: '$1M - $2M',
    shortLabel: '$1M-$2M',
    price: '$249',
    numericPrice: 249,
    annualPrice: '$174',
    annualNumericPrice: 174,
    annualTotal: '$2,088',
    annualSavings: '$900',
    period: '/mo',
    sparkiAccess: 'Full Sparki AI + Text with Sparki',
    support: 'Priority support + Sparki',
    onboarding: 'Guided onboarding + agent import',
    trialLabel: '14-day free trial · No card required',
    ctaLabel: 'Start 14-day free trial',
    ctaKind: 'signup',
    signupPlan: '1m_2m',
  },
  {
    id: '2m_5m',
    label: '$2M - $5M',
    shortLabel: '$2M-$5M',
    price: '$399',
    numericPrice: 399,
    annualPrice: '$279',
    annualNumericPrice: 279,
    annualTotal: '$3,348',
    annualSavings: '$1,440',
    period: '/mo',
    popular: true,
    sparkiAccess: 'Full Sparki AI + Text with Sparki',
    support: 'Priority support + Sparki',
    onboarding: 'Guided onboarding + agent import',
    trialLabel: '14-day free trial · No card required',
    ctaLabel: 'Start 14-day free trial',
    ctaKind: 'signup',
    signupPlan: '2m_5m',
  },
  {
    id: '5m_10m',
    label: '$5M - $10M',
    shortLabel: '$5M-$10M',
    price: '$599',
    numericPrice: 599,
    annualPrice: '$419',
    annualNumericPrice: 419,
    annualTotal: '$5,028',
    annualSavings: '$2,160',
    period: '/mo',
    sparkiAccess: 'Full Sparki AI + Text with Sparki',
    support: 'Priority support + Sparki',
    onboarding: 'Guided onboarding + agent import',
    trialLabel: '14-day free trial · No card required',
    ctaLabel: 'Start 14-day free trial',
    ctaKind: 'signup',
    signupPlan: '5m_10m',
  },
  {
    id: '10m_20m',
    label: '$10M - $20M',
    shortLabel: '$10M-$20M',
    price: '$1,099',
    numericPrice: 1099,
    annualPrice: '$769',
    annualNumericPrice: 769,
    annualTotal: '$9,228',
    annualSavings: '$3,960',
    period: '/mo',
    sparkiAccess: 'Full Sparki AI + Text with Sparki',
    support: 'Priority support + Sparki',
    onboarding: 'Guided onboarding + agent import',
    trialLabel: '14-day free trial · No card required',
    ctaLabel: 'Start 14-day free trial',
    ctaKind: 'signup',
    signupPlan: '10m_20m',
  },
  {
    id: '20m_40m',
    label: '$20M - $40M',
    shortLabel: '$20M-$40M',
    price: '$1,999',
    numericPrice: 1999,
    annualPrice: '$1,399',
    annualNumericPrice: 1399,
    annualTotal: '$16,788',
    annualSavings: '$7,200',
    period: '/mo',
    sparkiAccess: 'Full Sparki AI + Text with Sparki',
    support: 'Priority support + Sparki',
    onboarding: 'Guided onboarding + agent import',
    trialLabel: '14-day free trial · No card required',
    ctaLabel: 'Start 14-day free trial',
    ctaKind: 'signup',
    signupPlan: '20m_40m',
  },
  {
    id: '40m_plus',
    label: '$40M+',
    shortLabel: '$40M+',
    price: "Let's talk",
    annualPrice: "Let's talk",
    sparkiAccess: 'Full Sparki AI + Text with Sparki',
    support: 'Dedicated support',
    onboarding: 'Dedicated rollout & SLA',
    trialLabel: 'Tailored rollout and SLA',
    ctaLabel: 'Talk to our team',
    ctaKind: 'contact',
    signupPlan: '40m_plus',
  },
] as const;

export const freeRevenueBand: RevenueBand = revenueBands[0];
export const paidRevenueBands: readonly RevenueBand[] = revenueBands.slice(1);
export const DEFAULT_PAID_BAND_ID: RevenueBandId = '2m_5m';

export const includedFeatureGroups: readonly SharedFeatureGroup[] = [
  {
    title: 'Demand ESP forecasting',
    description: 'Backtested per-SKU forecasts and stock-risk visibility across every channel.',
    items: [
      'Per-SKU demand and seasonal curves',
      'Stockout correction and confidence grades',
      'Live reorder timing and days-of-cover metrics',
    ],
  },
  {
    title: 'Purchasing & supplier management',
    description: 'Turn reorder recommendations into reviewed purchase orders in one click.',
    items: [
      'Reviewed draft POs and full PO lifecycle',
      'MOQ, pack-size rounding, and price books',
      'Supplier lead times, quotes, and vendor portal',
    ],
  },
  {
    title: 'Warehousing & mobile scanning',
    description: 'Track stock accurately across every warehouse, bin, and handheld scanner.',
    items: [
      'Unlimited warehouses, bins, and transfers',
      'Receiving exceptions, landed cost, and cycle counts',
      'iOS and Android barcode scanning app',
    ],
  },
  {
    title: 'Manufacturing & BOMs',
    description: 'Plan raw materials alongside finished goods in the same system.',
    items: [
      'Multi-level bills of materials and spec templates',
      'Manufacturing orders and work order tracking',
      'Component availability and unit economics',
    ],
  },
  {
    title: 'Channels, B2B & accounting',
    description: 'Keep orders, wholesale buyers, and your general ledger in sync.',
    items: [
      'Shopify, Amazon, WooCommerce, Square, and Faire',
      'B2B wholesale store, EDI, and invoice matching',
      'QuickBooks Online, Xero, and Zoho Books sync',
    ],
  },
  {
    title: 'Sparki AI & governed MCP',
    description: 'AI assistance built into your workflow with approval before changes land.',
    items: [
      'Agent-led data import, mapping, and validation',
      'Claude and ChatGPT access over governed Spark MCP',
      'Starter Sparki on Free; full Sparki + SMS on paid plans',
    ],
  },
] as const;

export const threePlCallout: ThreePlPlanCallout = {
  eyebrow: '3PLs and multi-client operators',
  title: 'Managing inventory across client workspaces?',
  description:
    'Fulfillment providers and 3PLs get client-separated workspaces, shared or client-specific price books, and external warehouse feeds on a commercial model built for managed services.',
  ctaLabel: 'Start a free 3PL workspace',
  signupPlan: 'custom',
  exploreHref: '/3pl/',
  exploreLabel: 'Explore 3PL operations',
  signupNote: 'Opens a free, seeded 3PL workspace. Add a tailored agreement when you are ready.',
};

export const pricingFaqs = [
  {
    question: "How does Spark's revenue-based pricing work?",
    answer:
      'Every paid plan includes the complete Spark Inventory platform: demand forecasting, purchasing, warehousing, mobile scanning, manufacturing BOMs, B2B wholesale, accounting sync, full API and MCP access, guided onboarding, priority support, unlimited users, and unlimited SKUs, with zero add-on modules. Your price matches your trailing 12-month revenue band, starting free under $150K.',
  },
  {
    question: 'Is the Free plan under $150K a time-limited trial?',
    answer:
      'No. Everyone starts with a 14-day full-access trial with no credit card required, and accounts under $150K in trailing 12-month revenue roll automatically onto the Free plan at $0/mo with no time limit. You keep full forecasting, purchasing, warehousing, manufacturing workflows, and unlimited users, with a limited monthly Sparki AI allowance in app.',
  },
  {
    question: 'What does limited Sparki mean on the Free plan?',
    answer:
      'Free accounts get a starter monthly Sparki AI allowance for onboarding, import validation, and inventory questions inside the app. Paid plans starting at $149/mo monthly ($104/mo billed annually with our limited-time 30% annual discount) unlock full Sparki AI usage, Spark Signal automation rules, and Text with Sparki by SMS.',
  },
  {
    question: 'How is annual revenue calculated, and what happens as we grow?',
    answer:
      'During your 14-day trial, Spark calculates your trailing 12-month revenue across your connected sales channels and matches you to the right tier automatically. Plans adjust cleanly as your business grows or scales seasonally, with no surprise order overage charges.',
  },
  {
    question: 'How does the 14-day free trial work, and do I need a credit card?',
    answer:
      'Everyone signs up and drops into 14 days of full Spark and full Sparki AI without entering a credit card. Once your 14 days are up, Spark shows your calculated plan based on trailing 12-month revenue. If you are under $150K, you continue on Free ($0/mo) automatically with no card needed. If you are at $150K or above, you add a card to keep running on your matched monthly or annual plan; otherwise your workspace pauses cleanly with zero charges.',
  },
  {
    question: 'Do you charge per user, SKU, order, integration, or warehouse?',
    answer:
      'No. Every plan, including Free, includes unlimited users, unlimited SKUs, unlimited suppliers, unlimited warehouses, and native connectors for your stores and accounting tools.',
  },
  {
    question: 'Is manufacturing included, or is it an add-on?',
    answer:
      'Manufacturing is included on every plan with zero add-on module fees. Multi-level bills of materials, manufacturing orders, spec templates, and component availability come standard alongside WMS, mobile scanning, and full API/MCP access.',
  },
  {
    question: 'Can I pay monthly or annually?',
    answer:
      'Yes. Pay month to month with no long-term lock-in, or choose annual billing to lock in our limited-time 30% annual discount (up from our standard 20% annual discount, starting at $104/mo billed annually for $150K to $1M).',
  },
  {
    question: 'How does pricing work for 3PLs managing multiple client accounts?',
    answer:
      '3PLs and service operators can open a free, seeded 3PL workspace with client-separated inventory views and move to a tailored multi-client agreement when ready.',
  },
] as const;
