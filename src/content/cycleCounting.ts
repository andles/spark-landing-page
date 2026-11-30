// Cycle count planning math for the cycle counting page. Every input is a
// hypothetical the visitor types in; nothing here is Spark data.

export interface CycleClass {
  /** Number of SKUs in this class. */
  skus: number;
  /** How many times a year each SKU in the class is counted. */
  countsPerYear: number;
}

export interface CyclePlanInput {
  a: CycleClass;
  b: CycleClass;
  c: CycleClass;
  /** Days a year the team counts (for example 250 working days). */
  countingDays: number;
}

export interface CyclePlanResult {
  /** SKU counts needed in a year for each class and in total. */
  countsPerYear: { a: number; b: number; c: number; total: number };
  /** SKUs to count on each counting day (not rounded). */
  perDay: number;
  /** SKUs to count each week, assuming counting days are spread over 52 weeks. */
  perWeek: number;
  totalSkus: number;
}

const nonNegative = (n: number | undefined) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : 0);

/** Returns null when there is nothing to count or no counting days. */
export function planCycleCounts(input: CyclePlanInput): CyclePlanResult | null {
  const days = nonNegative(input.countingDays);
  const yearly = (cls: CycleClass) => nonNegative(cls.skus) * nonNegative(cls.countsPerYear);
  const a = yearly(input.a);
  const b = yearly(input.b);
  const c = yearly(input.c);
  const total = a + b + c;
  if (days === 0 || total === 0) return null;
  return {
    countsPerYear: { a, b, c, total },
    perDay: total / days,
    perWeek: total / 52,
    totalSkus: nonNegative(input.a.skus) + nonNegative(input.b.skus) + nonNegative(input.c.skus),
  };
}

/**
 * Inventory record accuracy: the share of counted SKUs whose record matched
 * the count within the tolerance. Returns null when nothing was counted.
 */
export function inventoryAccuracy(skusCounted: number, skusWithinTolerance: number): number | null {
  const counted = nonNegative(skusCounted);
  if (counted === 0) return null;
  return (Math.min(nonNegative(skusWithinTolerance), counted) / counted) * 100;
}

export const cycleCountingSteps = [
  { title: 'Rank your SKUs with ABC analysis', body: 'Sort items by yearly sales value. Roughly the top 20% of SKUs (A) carry most of the value, the next 30% (B) carry a share, and the remaining 50% (C) carry little.' },
  { title: 'Set how often each class is counted', body: 'A common starting point is A items monthly, B items quarterly and C items once or twice a year. Count anything that keeps showing errors more often, whatever its class.' },
  { title: 'Spread the counts across the calendar', body: 'Divide the year’s counts by your counting days to get a daily list. A few items every day is easier than a weekend of counting, and nobody has to stop shipping.' },
  { title: 'Count blind', body: 'Give counters the SKU and bin, not the quantity the system expects, so they count what is there instead of confirming a number.' },
  { title: 'Recount and find the cause', body: 'When a count misses by more than your tolerance, recount it. If it is still off, trace it: an unreceived delivery, a mis-pick, a unit-of-measure mix-up, or theft.' },
  { title: 'Adjust and track accuracy', body: 'Post the adjustment with a reason, then track the share of counts that matched. Rising accuracy shows the fixes are working.' },
] as const;

export const cycleCountingFaqs = [
  {
    question: 'What is cycle counting?',
    answer: 'Cycle counting is counting a small set of items on a schedule, every day or week, instead of counting the whole warehouse once a year. Over a cycle every item gets counted, high-value items more often, and the business keeps running while it happens.',
  },
  {
    question: 'How is cycle counting different from a physical inventory count?',
    answer: 'A physical inventory counts everything at once, usually at year end, and often means closing or freezing stock movement for a day or more. Cycle counting spreads the work across the year, finds errors within weeks instead of months, and leaves time to fix the cause. Many businesses that cycle count well no longer need a full annual count, though your accountant or auditor decides that.',
  },
  {
    question: 'How often should I cycle count?',
    answer: 'Base it on value and risk. A typical plan counts A items 12 times a year, B items 4 times and C items once or twice. Items that are small and easy to steal, often mis-picked, or with a history of errors deserve more counts. Use the planner on this page to see what a schedule means per day.',
  },
  {
    question: 'What is ABC cycle counting?',
    answer: 'ABC cycle counting sets how often each item is counted from its ABC class. A items, the few that carry most of the sales value, are counted most often, and C items, the many low-value ones, least often. It puts counting time where errors cost the most.',
  },
  {
    question: 'How do I calculate inventory accuracy?',
    answer: 'Inventory record accuracy = SKUs whose count matched the record within tolerance ÷ SKUs counted × 100. If 188 of 200 counted SKUs matched, accuracy is 94%. Set a tolerance per class, for example exact for A items and within 2% for C items, and track the rate over time.',
  },
  {
    question: 'Do I need software to cycle count?',
    answer: 'No. A printed or spreadsheet count sheet works, and the free inventory template includes one. Software helps once counts and adjustments need to update stock straight away, and when you want counts generated from a schedule and accuracy tracked automatically.',
  },
  {
    question: 'How does Spark Inventory handle counts?',
    answer: 'Count on the web or by scanning on the Spark mobile app, by bin. Each adjustment is posted with a reason and the person who made it, and stock on hand and inventory value update straight away, so reorder recommendations work from the corrected numbers.',
  },
] as const;
