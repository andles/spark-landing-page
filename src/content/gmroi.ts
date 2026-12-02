// GMROI (gross margin return on inventory investment) math for the GMROI
// calculator page. Every input is a hypothetical the visitor types in;
// nothing here is Spark data.
//
// GMROI = gross margin ÷ average inventory at cost, for the same period.
// Gross margin = net sales − cost of goods sold.

export interface GmroiInput {
  /** Net sales for the period, after returns and discounts. */
  netSales: number;
  /** Cost of goods sold for the period. */
  cogs: number;
  /** Inventory at cost on the first day of the period. */
  beginningInventory: number;
  /** Inventory at cost on the last day of the period. */
  endingInventory: number;
}

export interface GmroiResult {
  grossMargin: number;
  /** Gross margin ÷ net sales × 100. Null when net sales are zero. */
  grossMarginPct: number | null;
  /** (beginning + ending) ÷ 2. */
  averageInventory: number;
  /** Gross margin dollars earned per dollar of average inventory. */
  gmroi: number;
  /** COGS ÷ average inventory. */
  turnover: number;
}

export type GmroiOutcome =
  | { ok: true; result: GmroiResult }
  | { ok: false; reason: 'missing' | 'no-inventory' };

const finite = (n: number) => typeof n === 'number' && Number.isFinite(n);

/**
 * Sales, COGS and both inventory figures must be zero or more. A gross loss
 * (COGS above sales) is allowed and gives a negative GMROI, since that is the
 * honest answer. Without any inventory there is nothing to return on.
 */
export function calculateGmroi(input: GmroiInput): GmroiOutcome {
  const values = [input.netSales, input.cogs, input.beginningInventory, input.endingInventory];
  if (values.some((n) => !finite(n) || n < 0)) return { ok: false, reason: 'missing' };
  const averageInventory = (input.beginningInventory + input.endingInventory) / 2;
  if (averageInventory === 0) return { ok: false, reason: 'no-inventory' };
  const grossMargin = input.netSales - input.cogs;
  return {
    ok: true,
    result: {
      grossMargin,
      grossMarginPct: input.netSales > 0 ? (grossMargin / input.netSales) * 100 : null,
      averageInventory,
      gmroi: grossMargin / averageInventory,
      turnover: input.cogs / averageInventory,
    },
  };
}

/**
 * GMROI is gross margin % × sales-to-stock ratio, which is the same as
 * margin ÷ (1 − margin) × turnover. Used for the margin and turnover grid on
 * the page, with margin as a fraction (0.4 = 40%).
 */
export function gmroiFromMarginAndTurnover(marginFraction: number, turnover: number): number | null {
  if (!finite(marginFraction) || !finite(turnover) || marginFraction >= 1 || turnover < 0) return null;
  return (marginFraction / (1 - marginFraction)) * turnover;
}

export const gmroiFaqs = [
  {
    question: 'What is GMROI?',
    answer: 'GMROI stands for gross margin return on inventory investment. It tells you how many dollars of gross margin each dollar tied up in inventory earned over a period. A GMROI of 2.5 means every $1 of average inventory at cost brought in $2.50 of gross margin.',
  },
  {
    question: 'What is the GMROI formula?',
    answer: 'GMROI = gross margin ÷ average inventory at cost. Gross margin is net sales minus cost of goods sold, and average inventory is (beginning inventory + ending inventory) ÷ 2, both for the same period. For example, $500,000 of sales, $300,000 of COGS and $80,000 of average inventory give a GMROI of 200,000 ÷ 80,000 = 2.5.',
  },
  {
    question: 'What is a good GMROI?',
    answer: 'Above 1 means the inventory earns back more gross margin than it costs to hold at cost; below 1 means it does not. A common retail rule of thumb is 3 or more, but a good figure depends on the category: grocery runs on thin margins and fast turns, while jewelry and furniture have high margins and slow turns. Compare a SKU or category against its own history and its peers, not against a single universal number.',
  },
  {
    question: 'How is GMROI different from inventory turnover?',
    answer: 'Turnover counts how often inventory sells through (COGS ÷ average inventory) and ignores price. GMROI adds margin: it is turnover multiplied by margin ÷ (1 − margin). Two products that turn 4 times a year can have very different GMROI if one sells at a 20% margin and the other at 50%.',
  },
  {
    question: 'Should average inventory be at cost or at retail?',
    answer: 'At cost. GMROI measures the return on the money you actually spent on stock, so inventory is valued at what it cost you, ideally landed cost with freight and duty included. Using retail value inflates the denominator and makes every GMROI look worse than it is.',
  },
  {
    question: 'Why does GMROI fall even when sales grow?',
    answer: 'Because inventory grew faster than margin. Buying ahead of demand, deep discounting to clear slow stock, or carrying a long tail of SKUs that rarely sell all raise average inventory or cut margin. GMROI by SKU shows which items are dragging the total down.',
  },
  {
    question: 'How do you improve GMROI?',
    answer: 'Raise margin, lower average inventory, or both. In practice that means ordering closer to forecast demand instead of in large round lots, clearing dead stock before it ages further, reviewing prices on high-turn items, negotiating supplier costs, and cutting SKUs that tie up cash without selling.',
  },
  {
    question: 'How does Spark Inventory help with GMROI?',
    answer: 'Spark values stock at cost for every SKU and warehouse and records cost of goods sold from actual sales, which are the two halves of GMROI. Demand ESP forecasts each SKU so reorder recommendations size purchases to expected demand, and slow or aging stock is flagged so it can be acted on before it ties up more cash.',
  },
] as const;
