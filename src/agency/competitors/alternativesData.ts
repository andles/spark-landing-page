// ─────────────────────────────────────────────────────────────────────────────
// Shortlists for the plural "X alternatives" searches. Search Console shows the
// Zoho Inventory, inFlow, Cin7, and Fishbowl pages earning impressions for
// "zoho inventory alternatives", "inflow alternatives", "cin7 alternatives",
// and "fishbowl alternatives", where searchers expect a list of options rather
// than a single product pitch.
//
// Every competitor fact below comes from that vendor's public pricing page,
// checked on the option's `checked` date. Re-check the source before changing a
// fact, and update that option's date when you do. No ratings, review counts,
// or outcome claims.
// ─────────────────────────────────────────────────────────────────────────────
// Kept local: routeMeta imports this file for the ItemList schema.
const SITE_URL = 'https://sparkinventory.com';

const CHECKED_NOV_6 = 'November 6, 2026';
const CHECKED_DEC_30 = 'December 30, 2026';

export type AlternativeKey = 'spark' | 'zoho' | 'inflow' | 'cin7' | 'fishbowl' | 'katana';

export interface AlternativeOption {
  key: AlternativeKey;
  name: string;
  bestFor: string;
  pricing: string;
  users: string;
  planning: string;
  /** Spark: why teams pick it. Competitors: a sourced fact worth checking before you buy. */
  note: string;
  /** Vendor page the facts were checked against. */
  sourceUrl: string;
  /** Day the facts were last checked against sourceUrl, written out (e.g. "December 30, 2026"). */
  checked: string;
  /** Spark's own comparison page for this vendor, when there is one. */
  comparisonHref?: string;
  /** What the vendor's free plan covers, from sourceUrl. Absent when the pricing page lists no free plan. */
  freePlan?: string;
}

export const alternativeOptions: Record<AlternativeKey, AlternativeOption> = {
  spark: {
    key: 'spark',
    name: 'Spark Inventory',
    bestFor: 'Product businesses that want each purchase order planned from a demand forecast.',
    pricing: 'Free under $150K annual revenue. Paid plans from $149 to $1,999 a month monthly (or 30% off annually for a limited time).',
    users: 'Unlimited users on every plan.',
    planning: 'Per-SKU demand forecasts, seasonal curves, and draft purchase orders on every plan.',
    note: 'Sparki, or your own AI assistant over MCP, maps and validates your import for approval, with no onboarding fee. On paid plans ($149/mo and up), text Sparki to approve a draft purchase order from your phone.',
    sourceUrl: `${SITE_URL}/pricing/`,
    checked: CHECKED_DEC_30,
    freePlan: 'Free under $150K annual revenue, with every feature, unlimited users, SKUs, and locations, and a limited monthly Sparki allowance. No time limit.',
  },
  zoho: {
    key: 'zoho',
    name: 'Zoho Inventory',
    bestFor: 'Small teams that want a low entry price, especially those already on Zoho apps.',
    pricing: 'Free for 50 orders a month. Paid plans from $29 to $249 a month, billed annually.',
    users: '1 to 10 users by plan; extra users are $7.50 a month.',
    planning: 'Reorder levels and replenishment alerts.',
    note: 'Each plan caps users, locations, and monthly orders.',
    sourceUrl: 'https://www.zoho.com/us/inventory/pricing/',
    checked: CHECKED_DEC_30,
    comparisonHref: '/zoho-inventory-alternative/',
    freePlan: 'Free for 50 orders a month, 1 user, and 1 location.',
  },
  inflow: {
    key: 'inflow',
    name: 'inFlow Inventory',
    bestFor: 'Teams that want barcode-driven stock control with unlimited integrations.',
    pricing: 'Lite $99, Core $299, Pro $499, and Max $699 a month, billed annually.',
    users: '2, 5, 10, or 20 team members by plan.',
    planning: 'Reorder points and recommended reorder points.',
    note: 'A $499 onboarding package is required on Core and above. Manufacturing is a separate product, inFlow Manufacturing, from $169 a month.',
    sourceUrl: 'https://www.inflowinventory.com/software-pricing-inflow-2026',
    checked: CHECKED_DEC_30,
    comparisonHref: '/inflow-alternative/',
  },
  cin7: {
    key: 'cin7',
    name: 'Cin7 Core',
    bestFor: 'Established multichannel brands that want a broad platform with over 700 app partners.',
    pricing: 'Standard $349, Pro $599, and Advanced $1,199 a month.',
    users: '5, 10, or 15 users by plan.',
    planning: 'ForesightAI demand forecasting is an add-on.',
    note: 'Integrations and yearly sale-order volume are capped by plan.',
    sourceUrl: 'https://www.cin7.com/pricing/',
    checked: CHECKED_NOV_6,
    comparisonHref: '/cin7-alternative/',
  },
  fishbowl: {
    key: 'fishbowl',
    name: 'Fishbowl',
    bestFor: 'Warehouses built around QuickBooks, and manufacturers on Fishbowl Advanced.',
    pricing: 'Essentials $229, Growth $429, and Scale $729 a month, billed annually.',
    users: '2, 5, or 10 users by plan.',
    planning: 'Reorder points and demand forecasting on every Fishbowl Inventory plan.',
    note: 'An implementation package is part of every purchase. Manufacturing needs Fishbowl Advanced Manufacturing, from $675 a month.',
    sourceUrl: 'https://www.fishbowl.ai/pricing',
    checked: CHECKED_DEC_30,
    comparisonHref: '/fishbowl-alternative/',
  },
  katana: {
    key: 'katana',
    name: 'Katana',
    bestFor: 'Manufacturers that want their setup scoped and built for them by the vendor.',
    pricing: 'Advantage is custom-priced on an annual contract. A Free plan covers up to 30 SKUs.',
    users: 'Unlimited users.',
    planning: 'Planning, forecasting, and AI replenishment.',
    note: 'No published price for the paid plan. AI Replenishment, custom integrations, and guided setup are on Advantage only.',
    sourceUrl: 'https://katanamrp.com/pricing/',
    checked: CHECKED_DEC_30,
    freePlan: 'Free for up to 30 SKUs with basic features, unlimited users, and unlimited integrations.',
  },
};

/** The check dates behind a set of options, oldest first, as one phrase ("November 6 and December 30, 2026"). */
export function checkedDates(keys: readonly AlternativeKey[]): string {
  const dates = [...new Set(keys.filter((key) => key !== 'spark').map((key) => alternativeOptions[key].checked))]
    .sort((a, b) => Date.parse(a) - Date.parse(b));
  if (dates.length < 2) return dates[0] ?? CHECKED_DEC_30;
  const sameYear = dates.every((date) => date.slice(-4) === dates[0].slice(-4));
  const parts = sameYear ? dates.map((date, i) => (i === dates.length - 1 ? date : date.replace(/, \d{4}$/, ''))) : dates;
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

export interface AlternativesShortlist {
  /** The tool searchers are leaving, as written in the heading. */
  incumbent: string;
  eyebrow: string;
  title: string;
  /** Answer-first summary, also used as the FAQ answer. */
  summary: string;
  options: AlternativeKey[];
  /** The Spark page this shortlist sits on, with a trailing slash. */
  pagePath: string;
}

function listNames(keys: AlternativeKey[]) {
  const names = keys.map((key) => alternativeOptions[key].name);
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

function shortlist(incumbent: string, pagePath: string, options: AlternativeKey[], fits: string): AlternativesShortlist {
  return {
    pagePath,
    incumbent,
    eyebrow: `${incumbent} alternatives`,
    title: `${options.length} ${incumbent} alternatives, compared`,
    summary: `The most common ${incumbent} alternatives are ${listNames(options)}. ${fits}`,
    options,
  };
}

export const alternativesShortlists = {
  zoho: shortlist(
    'Zoho Inventory',
    '/zoho-inventory-alternative/',
    ['spark', 'inflow', 'cin7', 'katana', 'fishbowl'],
    'Spark is the pick for teams that want demand forecasts and draft purchase orders included on every plan, with unlimited users and free access under $150K annual revenue. inFlow fits barcode-driven stock control, Cin7 Core fits established multichannel brands, Katana fits manufacturers that want a vendor-built setup, and Fishbowl fits QuickBooks-centered warehouses.',
  ),
  inflow: shortlist(
    'inFlow',
    '/inflow-alternative/',
    ['spark', 'zoho', 'cin7', 'fishbowl', 'katana'],
    'Spark is the pick for teams that want demand forecasts and draft purchase orders included on every plan, with unlimited users and free access under $150K annual revenue. Zoho Inventory fits small teams that want a low entry price, Cin7 Core fits established multichannel brands, Fishbowl fits QuickBooks-centered warehouses, and Katana fits manufacturers that want a vendor-built setup.',
  ),
  cin7: shortlist(
    'Cin7',
    '/cin7-alternative/',
    ['spark', 'katana', 'fishbowl', 'inflow', 'zoho'],
    'Spark is the pick for teams that want demand forecasts and draft purchase orders on every plan, with no forecasting add-on, unlimited users, and free access under $150K annual revenue. Katana fits manufacturers that want a vendor-built setup, Fishbowl fits QuickBooks-centered warehouses, inFlow fits barcode-driven stock control, and Zoho Inventory fits small teams that want a low entry price.',
  ),
  fishbowl: shortlist(
    'Fishbowl',
    '/fishbowl-alternative/',
    ['spark', 'inflow', 'cin7', 'katana', 'zoho'],
    'Spark is the pick for teams that want demand forecasts and draft purchase orders on every plan, with no forecasting add-on and unlimited users on paid plans. inFlow fits barcode-driven stock control, Cin7 Core fits established multichannel brands, Katana fits manufacturers that want a vendor-built setup, and Zoho Inventory fits small teams that want a low entry price.',
  ),
} as const satisfies Record<string, AlternativesShortlist>;

export type ShortlistKey = keyof typeof alternativesShortlists;

/** ItemList structured data naming each option in the order shown on the page. */
export function buildAlternativesItemListSchema(key: ShortlistKey) {
  const list = alternativesShortlists[key];
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${SITE_URL}${list.pagePath}#alternatives`,
    name: list.title.charAt(0).toUpperCase() + list.title.slice(1),
    numberOfItems: list.options.length,
    itemListElement: list.options.map((optionKey, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: alternativeOptions[optionKey].name,
      url: alternativeOptions[optionKey].sourceUrl,
    })),
  };
}
