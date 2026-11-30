// Markup and margin math for the public markup calculator page. Every input is
// a hypothetical the visitor types in; nothing here is a measured Spark result.

export type MarkupMode = 'markup' | 'price' | 'margin';

export interface MarkupInput {
  /** Unit cost: what one unit costs you to buy or make. */
  cost: number;
  /** Which value the visitor knows besides cost. */
  mode: MarkupMode;
  /** Markup percent (mode 'markup'), selling price (mode 'price') or gross margin percent (mode 'margin'). */
  value: number;
}

export interface MarkupResult {
  cost: number;
  /** Selling price per unit. */
  price: number;
  /** Gross profit per unit: price minus cost. */
  profit: number;
  /** Markup as a percent of cost: profit ÷ cost × 100. */
  markupPct: number;
  /** Gross margin as a percent of price: profit ÷ price × 100. */
  marginPct: number;
}

const finite = (value: number | undefined) => (typeof value === 'number' && Number.isFinite(value) ? value : Number.NaN);

/**
 * Returns null when the inputs cannot describe a price: no positive cost, a
 * negative markup, a price of zero or less, or a margin of 100% or more
 * (which would need an infinite price). A price below cost is allowed and
 * gives a negative markup and margin, which is what a loss-leader really is.
 */
export function calculateMarkup(input: MarkupInput): MarkupResult | null {
  const cost = finite(input.cost);
  const value = finite(input.value);
  if (!(cost > 0) || Number.isNaN(value)) return null;

  let price: number;
  if (input.mode === 'markup') {
    if (value < 0) return null;
    price = cost * (1 + value / 100);
  } else if (input.mode === 'price') {
    if (!(value > 0)) return null;
    price = value;
  } else {
    if (value < 0 || value >= 100) return null;
    price = cost / (1 - value / 100);
  }

  const profit = price - cost;
  return {
    cost,
    price,
    profit,
    markupPct: (profit / cost) * 100,
    marginPct: (profit / price) * 100,
  };
}

/** Margin percent for a given markup percent: markup ÷ (100 + markup) × 100. */
export const markupToMargin = (markupPct: number) => (markupPct / (100 + markupPct)) * 100;

/** Markup percent for a given margin percent: margin ÷ (100 − margin) × 100. */
export const marginToMarkup = (marginPct: number) => (marginPct / (100 - marginPct)) * 100;

/** Common markups and the margin each gives, for the conversion table. */
export const markupTable = [10, 20, 25, 30, 33.33, 40, 50, 60, 75, 100, 150, 200].map((markupPct) => ({
  markupPct,
  marginPct: markupToMargin(markupPct),
  multiplier: 1 + markupPct / 100,
}));

export const markupFaqs = [
  {
    question: 'What is the markup formula?',
    answer: 'Markup % = (selling price − cost) ÷ cost × 100. To get a price from a markup, multiply the cost by 1 plus the markup: selling price = cost × (1 + markup ÷ 100). A $20 item with a 50% markup sells for $20 × 1.5 = $30.',
  },
  {
    question: 'How do I calculate a 30% markup?',
    answer: 'Multiply the cost by 1.3. An item that costs $40 sells for $40 × 1.3 = $52, a profit of $12 per unit. That 30% markup is a 23.1% gross margin, because the $12 profit is 23.1% of the $52 price.',
  },
  {
    question: 'What is the difference between markup and margin?',
    answer: 'Both use the same profit per unit. Markup divides it by the cost; margin divides it by the selling price. So markup is always the larger number: a 50% markup is a 33.3% margin, and a 100% markup (doubling the cost) is a 50% margin. Our guide to margin vs markup covers when to use each.',
  },
  {
    question: 'How do I convert markup to margin, or margin to markup?',
    answer: 'Margin % = markup ÷ (100 + markup) × 100, so a 25% markup is 25 ÷ 125 = a 20% margin. Markup % = margin ÷ (100 − margin) × 100, so a 40% margin is 40 ÷ 60 = a 66.7% markup. The table on this page lists the common pairs.',
  },
  {
    question: 'How do I price a product to hit a target margin?',
    answer: 'Divide the cost by 1 minus the target margin. For a 40% margin on a $30 item: $30 ÷ 0.6 = $50. Adding 40% to the cost instead ($42) only gives a 28.6% margin, which is the most common pricing mistake. Choose "Target margin" in the calculator to do it for you.',
  },
  {
    question: 'What cost should I use?',
    answer: 'Use the full landed cost of one unit: the supplier price plus freight, duties and any packaging you add before it sells. Leaving freight out makes every markup look better than it is. If costs change from order to order, use the cost of the stock you are pricing now, not the oldest or cheapest batch.',
  },
  {
    question: 'What is keystone pricing?',
    answer: 'Keystone pricing means doubling the cost: a 100% markup, which is a 50% gross margin. It is a common starting point in retail, then adjusted for how fast an item sells, what competitors charge and how much it costs to hold.',
  },
  {
    question: 'How does Spark Inventory help with pricing and margin?',
    answer: 'Spark keeps each item’s cost from your purchase orders and supplier price books, so margin is worked out on what you actually paid. Through the Spark connector, Claude or ChatGPT can compare holding the price, a markdown or a bundle for slow stock, with the margin each one keeps.',
  },
] as const;
