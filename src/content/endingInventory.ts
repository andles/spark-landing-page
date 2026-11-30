// Inventory accounting math for the ending inventory calculator page. Every
// input is a hypothetical the visitor types in; nothing here is Spark data.
//
// The identity behind all of it, at cost for one period:
//   beginning inventory + purchases = cost of goods sold + ending inventory

export type SolveFor = 'ending' | 'beginning' | 'cogs';

export interface EndingInventoryInput {
  solveFor: SolveFor;
  /** Inventory at cost on the first day of the period. Ignored when solving for it. */
  beginning: number;
  /** Purchases at cost during the period, freight in included. */
  purchases: number;
  /** Cost of goods sold in the period. Ignored when solving for it. */
  cogs: number;
  /** Inventory at cost on the last day of the period. Ignored when solving for it. */
  ending: number;
}

export interface EndingInventoryResult {
  beginning: number;
  purchases: number;
  cogs: number;
  ending: number;
  /** Goods available for sale: beginning + purchases. */
  available: number;
  /** (beginning + ending) ÷ 2. */
  averageInventory: number;
  /** COGS ÷ average inventory; null when average inventory is zero. */
  turnover: number | null;
}

export type EndingInventoryOutcome =
  | { ok: true; result: EndingInventoryResult }
  | { ok: false; reason: 'missing' | 'negative' };

const value = (n: number | undefined) => (typeof n === 'number' && Number.isFinite(n) ? n : Number.NaN);

/**
 * Inputs other than the one solved for must be zero or more. A negative
 * answer means the numbers cannot all be true (for example more sold than
 * was ever available), so it is reported as such rather than shown.
 */
export function calculateEndingInventory(input: EndingInventoryInput): EndingInventoryOutcome {
  const known = {
    beginning: value(input.beginning),
    purchases: value(input.purchases),
    cogs: value(input.cogs),
    ending: value(input.ending),
  };
  const needed = (['beginning', 'purchases', 'cogs', 'ending'] as const).filter((key) => key !== input.solveFor);
  if (needed.some((key) => Number.isNaN(known[key]) || known[key] < 0)) return { ok: false, reason: 'missing' };

  let { beginning, cogs, ending } = known;
  const { purchases } = known;
  if (input.solveFor === 'ending') ending = beginning + purchases - cogs;
  if (input.solveFor === 'beginning') beginning = ending + cogs - purchases;
  if (input.solveFor === 'cogs') cogs = beginning + purchases - ending;
  if (ending < 0 || beginning < 0 || cogs < 0) return { ok: false, reason: 'negative' };

  const averageInventory = (beginning + ending) / 2;
  return {
    ok: true,
    result: {
      beginning,
      purchases,
      cogs,
      ending,
      available: beginning + purchases,
      averageInventory,
      turnover: averageInventory > 0 ? cogs / averageInventory : null,
    },
  };
}

export const endingInventoryFaqs = [
  {
    question: 'What is the ending inventory formula?',
    answer: 'Ending inventory = beginning inventory + purchases − cost of goods sold, all at cost for the same period. If you started the quarter with $40,000 of stock, bought $25,000 and sold goods that cost $30,000, ending inventory is 40,000 + 25,000 − 30,000 = $35,000.',
  },
  {
    question: 'How do you calculate ending inventory?',
    answer: 'Either count it or work it out. Counting means a physical count of every item multiplied by its unit cost. Working it out uses the formula: beginning inventory plus purchases minus cost of goods sold. Doing both and comparing them shows your shrinkage: stock that was lost, damaged or never recorded.',
  },
  {
    question: 'How do you calculate beginning inventory?',
    answer: 'Beginning inventory is last period’s ending inventory. If you only have this period’s figures, rearrange the formula: beginning inventory = ending inventory + cost of goods sold − purchases.',
  },
  {
    question: 'What is the cost of goods sold formula?',
    answer: 'COGS = beginning inventory + purchases − ending inventory. It is the cost of the stock that left the business through sales in the period. Include freight in on purchases, and use the same costing method (FIFO, LIFO or weighted average) for both inventory figures.',
  },
  {
    question: 'How do you calculate average inventory?',
    answer: 'Average inventory = (beginning inventory + ending inventory) ÷ 2. For a smoother figure over a year, add up each month’s ending inventory plus the opening balance and divide by 13. Average inventory is what inventory turnover and days in inventory are measured against.',
  },
  {
    question: 'Does FIFO or LIFO change ending inventory?',
    answer: 'Yes, when costs change. FIFO assumes the oldest units sell first, so ending inventory is valued at the newest, usually higher, costs. LIFO assumes the newest sell first, so ending inventory carries older costs. The formula is the same; only the cost per unit differs. LIFO is not allowed under IFRS.',
  },
  {
    question: 'Should I use units or dollars?',
    answer: 'The formula works in either. Accounting uses dollars at cost. For a single item, units are often more useful: units on hand at the start plus units received minus units sold tells you what should be on the shelf, which you can check against a count.',
  },
  {
    question: 'How does Spark Inventory track ending inventory?',
    answer: 'Spark keeps stock on hand by SKU and warehouse as orders, receipts, transfers and adjustments happen, and values it at cost from its cost layers, so the current inventory value is always one question away. Counts and adjustments are recorded with who made them, so a gap between expected and counted stock can be traced.',
  },
] as const;
