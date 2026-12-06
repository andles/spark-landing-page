// Fill rate math for the fill rate calculator page. Every input is a
// hypothetical the visitor types in; nothing here is Spark data.
//
// Unit fill rate = units shipped on the first shipment ÷ units ordered × 100.
// Line fill rate = order lines shipped complete ÷ order lines × 100.
// Order fill rate = orders shipped complete ÷ orders × 100.

export interface FillRatePair {
  /** Units, lines or orders the customers asked for. NaN when blank. */
  ordered: number;
  /** How many of them went out complete on the first shipment. NaN when blank. */
  filled: number;
}

export type FillRateOutcome =
  | { ok: true; rate: number; short: number }
  | { ok: false; reason: 'blank' | 'invalid' | 'more-filled' };

const finite = (n: number) => typeof n === 'number' && Number.isFinite(n);

/** One fill rate from an ordered and a filled count. Both blank is 'blank', not an error. */
export function calculateFillRate({ ordered, filled }: FillRatePair): FillRateOutcome {
  if (!finite(ordered) && !finite(filled)) return { ok: false, reason: 'blank' };
  if (!finite(ordered) || !finite(filled) || ordered <= 0 || filled < 0) return { ok: false, reason: 'invalid' };
  if (filled > ordered) return { ok: false, reason: 'more-filled' };
  return { ok: true, rate: (filled / ordered) * 100, short: ordered - filled };
}

export const fillRateKinds = [
  { name: 'Unit fill rate', why: 'The share of units ordered that shipped on the first shipment. The most forgiving measure: one short unit on a big order barely moves it.' },
  { name: 'Line fill rate', why: 'The share of order lines shipped complete. A line with 9 of 10 units counts as a miss, so it is stricter than unit fill rate.' },
  { name: 'Order fill rate', why: 'The share of orders shipped complete, with nothing backordered. The strictest measure, and the closest to what the customer feels.' },
] as const;

export const fillRateFaqs = [
  {
    question: 'What is fill rate?',
    answer: 'Fill rate is the share of customer demand you ship from stock on the first shipment, without a backorder or a lost sale. It is measured in units, order lines or whole orders, and it is one of the main ways to measure customer service in inventory management.',
  },
  {
    question: 'How do you calculate fill rate?',
    answer: 'Fill rate = units shipped on the first shipment ÷ units ordered × 100. For example, if customers ordered 1,200 units and you shipped 1,140 on the first shipment, the unit fill rate is 95%. Use lines or orders instead of units for line fill rate and order fill rate.',
  },
  {
    question: 'What is a good fill rate?',
    answer: 'Many distributors and retailers aim for a unit fill rate in the mid to high 90s, but the right target depends on your products and customers. A higher target means more safety stock, so set it item by item: high for the items customers cannot wait for, lower for slow movers.',
  },
  {
    question: 'What is the difference between fill rate and service level?',
    answer: 'Service level, as used in most safety stock formulas, is the chance of not running out during a replenishment cycle. Fill rate is the share of demand you actually ship. You can run out briefly in a cycle and still fill most units, so fill rate is usually higher than the cycle service level.',
  },
  {
    question: 'What is the difference between order fill rate and line fill rate?',
    answer: 'Line fill rate counts each order line on its own; order fill rate only counts an order if every line shipped complete. An order with ten lines and one short line is 90% on lines but a miss on orders. That is why order fill rate is always the lowest of the three.',
  },
  {
    question: 'Should backorders that ship later count as filled?',
    answer: 'No. Fill rate measures what shipped on the first shipment. A backorder that ships next week still kept the customer waiting, so count it as not filled. Track backorders separately if you want to see how quickly they were cleared.',
  },
  {
    question: 'How do I improve fill rate?',
    answer: 'Reorder on time for your real lead times, keep safety stock on the items that drive most orders, fix inventory accuracy so the system does not promise stock that is not there, and watch suppliers who ship short. Often a few SKUs cause most of the misses.',
  },
  {
    question: 'How does Spark Inventory help with fill rate?',
    answer: 'Spark records what each sales order asked for and what shipped, so backorders are visible. It sets reorder points with safety stock from your sales history and each supplier’s lead time, and short deliveries from suppliers are flagged when purchase orders are received.',
  },
] as const;
