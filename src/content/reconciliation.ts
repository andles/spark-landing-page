// Inventory reconciliation math for the inventory reconciliation page.
// Every input is a hypothetical the visitor types in; nothing here is Spark data.
//
// For each item: variance = counted − on record (units), and variance value =
// variance units × unit cost. A negative variance means stock is missing.
// Net value variance sums the signed values; gross sums their absolute values,
// so overs and shorts can't cancel each other out of sight.

export interface CountLine {
  sku: string;
  onRecord: number;
  counted: number;
  unitCost: number;
}

export interface LineVariance extends CountLine {
  units: number;
  value: number;
  /** Variance as a share of the record, or null when the record is 0. */
  pct: number | null;
}

export interface ReconciliationResult {
  lines: LineVariance[];
  recordValue: number;
  countedValue: number;
  netValue: number;
  grossValue: number;
  matched: number;
  /** Share of lines whose count matched the record exactly, 0 to 100. */
  accuracy: number;
}

const ok = (n: number) => Number.isFinite(n) && n >= 0;
const round2 = (n: number) => Math.round(n * 100) / 100;

export function reconcile(lines: CountLine[]): ReconciliationResult | null {
  if (lines.length === 0 || !lines.every((l) => ok(l.onRecord) && ok(l.counted) && ok(l.unitCost))) return null;
  const out = lines.map((l) => {
    const units = l.counted - l.onRecord;
    return { ...l, units, value: round2(units * l.unitCost), pct: l.onRecord === 0 ? null : (units / l.onRecord) * 100 };
  });
  const matched = out.filter((l) => l.units === 0).length;
  return {
    lines: out,
    recordValue: round2(out.reduce((s, l) => s + l.onRecord * l.unitCost, 0)),
    countedValue: round2(out.reduce((s, l) => s + l.counted * l.unitCost, 0)),
    netValue: round2(out.reduce((s, l) => s + l.value, 0)),
    grossValue: round2(out.reduce((s, l) => s + Math.abs(l.value), 0)),
    matched,
    accuracy: (matched / out.length) * 100,
  };
}

export const reconciliationSteps = [
  { title: 'Freeze or cut off', body: 'Pick a cut-off time. Post every receipt, shipment and transfer up to it, and hold new ones until the count is in.' },
  { title: 'Count what is there', body: 'Count by location, not from the record, so the counter is not anchored to the expected number.' },
  { title: 'Compare to the record', body: 'List every item where the count differs from the record, in units and in dollars.' },
  { title: 'Investigate before adjusting', body: 'Check unposted receipts, shipments, unit-of-measure mix-ups and stock in the wrong bin. Recount big or costly differences.' },
  { title: 'Adjust and record why', body: 'Post the adjustment with a reason (damage, theft, data entry, supplier short-ship) and the matching accounting entry.' },
  { title: 'Fix the cause', body: 'Group adjustments by reason. Recurring reasons point to the process to fix, such as receiving without scanning.' },
];

export const reconciliationFaqs = [
  {
    question: 'What is inventory reconciliation?',
    answer: 'Inventory reconciliation is comparing the stock your records say you have with what is physically on the shelf, finding out why they differ, and adjusting the records so they match. It is usually done after a full physical count or a cycle count.',
  },
  {
    question: 'How do you calculate an inventory variance?',
    answer: 'Variance in units = counted quantity − quantity on record. Variance in dollars = variance units × unit cost. A negative number means stock is missing (shrinkage), a positive one means there is more than the record shows.',
  },
  {
    question: 'What is the difference between net and gross variance?',
    answer: 'Net variance adds the overs and shorts together, so a $500 overage and a $500 shortage net to zero. Gross variance adds their absolute values, $1,000 in that case. Gross variance shows how far off the records really are.',
  },
  {
    question: 'How often should inventory be reconciled?',
    answer: 'At least once a year for financial statements, and usually at each month-end close. Businesses that cycle count reconcile a slice of items every week, with fast or costly items counted more often.',
  },
  {
    question: 'What causes inventory discrepancies?',
    answer: 'The usual causes are receipts or shipments not posted yet, items picked or put away in the wrong location, unit-of-measure mistakes (cases counted as units), damage and theft that were never recorded, and supplier short-shipments that were received as full.',
  },
  {
    question: 'How do you record an inventory adjustment in accounting?',
    answer: 'A shortage debits an inventory shrinkage or adjustment expense account and credits inventory for the cost of the missing units. An overage does the reverse. Record the reason with each adjustment so it can be reviewed later.',
  },
  {
    question: 'Can Spark Inventory help reconcile inventory?',
    answer: 'Yes. In Spark Inventory you record a count for each item at each location, and the count sets on-hand there. The movement log shows every receipt, sale, adjustment and move with who did it, which helps explain a difference, and count adjustments post their accounting entries.',
  },
];
