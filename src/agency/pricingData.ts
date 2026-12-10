export type PricingCtaKind = 'signup' | 'contact';
export type BillingCycle = 'monthly';
export type SignupPlanSlug =
  | 'free'
  | '250k_1m'
  | '1m_5m'
  | '5m_10m'
  | '10m_20m'
  | '20m_40m'
  | '40m_plus'
  | 'custom';
export type RevenueBandId =
  | 'under_250k'
  | '250k_1m'
  | '1m_5m'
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

export const revenueBands: readonly RevenueBand[] = [
  {
    id: 'under_250k',
    label: 'Under $250K',
    shortLabel: '<$250K',
    price: '$0',
    numericPrice: 0,
    period: '/mo',
    isFree: true,
    sparkiAccess: 'Limited monthly Sparki allowance',
    support: 'Community + Sparki',
    onboarding: 'Self-serve + agent import',
    trialLabel: 'Free ongoing under $250K revenue',
    ctaLabel: 'Start free',
    ctaKind: 'signup',
    signupPlan: 'free',
  },
  {
    id: '250k_1m',
    label: '$250K - $1M',
    shortLabel: '$250K-$1M',
    price: '$99',
    numericPrice: 99,
    period: '/mo',
    sparkiAccess: 'Full Sparki AI + Text with Sparki',
    support: 'Email + Sparki',
    onboarding: 'Self-serve + agent import',
    trialLabel: '14-day free trial',
    ctaLabel: 'Start 14-day free trial',
    ctaKind: 'signup',
    signupPlan: '250k_1m',
  },
  {
    id: '1m_5m',
    label: '$1M - $5M',
    shortLabel: '$1M-$5M',
    price: '$199',
    numericPrice: 199,
    period: '/mo',
    popular: true,
    sparkiAccess: 'Full Sparki AI + Text with Sparki',
    support: 'Email + Sparki',
    onboarding: 'Self-serve + guided check-in',
    trialLabel: '14-day free trial',
    ctaLabel: 'Start 14-day free trial',
    ctaKind: 'signup',
    signupPlan: '1m_5m',
  },
  {
    id: '5m_10m',
    label: '$5M - $10M',
    shortLabel: '$5M-$10M',
    price: '$349',
    numericPrice: 349,
    period: '/mo',
    sparkiAccess: 'Full Sparki AI + Text with Sparki',
    support: 'Priority email + Sparki',
    onboarding: 'Guided onboarding',
    trialLabel: '14-day free trial',
    ctaLabel: 'Start 14-day free trial',
    ctaKind: 'signup',
    signupPlan: '5m_10m',
  },
  {
    id: '10m_20m',
    label: '$10M - $20M',
    shortLabel: '$10M-$20M',
    price: '$599',
    numericPrice: 599,
    period: '/mo',
    sparkiAccess: 'Full Sparki AI + Text with Sparki',
    support: 'Priority + human escalation',
    onboarding: 'Guided implementation',
    trialLabel: '14-day free trial',
    ctaLabel: 'Start 14-day free trial',
    ctaKind: 'signup',
    signupPlan: '10m_20m',
  },
  {
    id: '20m_40m',
    label: '$20M - $40M',
    shortLabel: '$20M-$40M',
    price: '$1,099',
    numericPrice: 1099,
    period: '/mo',
    sparkiAccess: 'Full Sparki AI + Text with Sparki',
    support: 'Priority + human escalation',
    onboarding: 'Guided implementation',
    trialLabel: '14-day free trial',
    ctaLabel: 'Start 14-day free trial',
    ctaKind: 'signup',
    signupPlan: '20m_40m',
  },
  {
    id: '40m_plus',
    label: '$40M+',
    shortLabel: '$40M+',
    price: "Let's talk",
    sparkiAccess: 'Full Sparki AI + Text with Sparki',
    support: 'Dedicated',
    onboarding: 'Full implementation',
    trialLabel: 'Tailored rollout and SLA',
    ctaLabel: 'Talk to our team',
    ctaKind: 'contact',
    signupPlan: '40m_plus',
  },
] as const;

export const freeRevenueBand: RevenueBand = revenueBands[0];
export const paidRevenueBands: readonly RevenueBand[] = revenueBands.slice(1);
export const DEFAULT_PAID_BAND_ID: RevenueBandId = '1m_5m';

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
      'Every plan includes the complete Spark Inventory platform: demand forecasting, purchasing, warehousing, mobile scanning, manufacturing BOMs, B2B wholesale, accounting sync, unlimited users, and unlimited SKUs. Instead of gating features or charging per seat, your monthly price matches your trailing 12-month revenue band, starting free under $250K.',
  },
  {
    question: 'Is the Free plan under $250K a time-limited trial?',
    answer:
      'No. Businesses under $250K in trailing 12-month revenue can run Spark free with no time limit, including full forecasting, purchasing, warehousing, manufacturing workflows, and unlimited users. Free includes a limited monthly Sparki AI allowance in app.',
  },
  {
    question: 'What does limited Sparki mean on the Free plan?',
    answer:
      'Free accounts get a starter monthly Sparki AI allowance for onboarding, import validation, and inventory questions inside the app. Paid plans starting at $99/mo unlock full Sparki AI usage, Spark Signal automation rules, and Text with Sparki by SMS.',
  },
  {
    question: 'How is annual revenue calculated, and what happens as we grow?',
    answer:
      'Your band is based on trailing 12-month gross merchandise value or revenue across your connected sales channels. Plans are billed month to month and adjust cleanly as your business grows or scales seasonally, with no annual lock-in or surprise order overage charges.',
  },
  {
    question: 'Do paid plans include a free trial?',
    answer:
      'Yes. Every self-serve paid revenue band from $250K - $1M through $20M - $40M starts with a 14-day free trial so your team can connect data and test live workflows before billing begins.',
  },
  {
    question: 'Do you charge per user, SKU, order, integration, or warehouse?',
    answer:
      'No. Every plan, including Free, includes unlimited users, unlimited SKUs, unlimited suppliers, unlimited warehouses, and native connectors for your stores and accounting tools.',
  },
  {
    question: 'Is manufacturing included, or is it an add-on?',
    answer:
      'Manufacturing is included on every plan with no separate module fee. Multi-level bills of materials, manufacturing orders, spec templates, and component availability come standard.',
  },
  {
    question: 'Is there an annual contract?',
    answer:
      'No. All published plans are billed monthly with no long-term contracts, so you can change your revenue band or cancel at any time.',
  },
  {
    question: 'How does pricing work for 3PLs managing multiple client accounts?',
    answer:
      '3PLs and service operators can open a free, seeded 3PL workspace with client-separated inventory views and move to a tailored multi-client agreement when ready.',
  },
] as const;
