// Stock rotation math for the public FEFO page. Every lot is a hypothetical the
// visitor types in; nothing here is Spark data. Dates are calendar days
// (YYYY-MM-DD) and are never passed through a time zone.

export interface Lot {
  label: string;
  units: number;
  /** Day the lot was received, YYYY-MM-DD. */
  received: string;
  /** Day the lot expires, YYYY-MM-DD. */
  expires: string;
}

export interface Pick { label: string; units: number }

export interface RotationResult {
  fefo: Pick[];
  fifo: Pick[];
  /** Units left in each lot on its expiry day if stock sells at the daily rate, oldest expiry first. */
  atRisk: { label: string; expires: string; unitsLeft: number }[];
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const dayNumber = (iso: string) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10))) / 86_400_000;
const valid = (lot: Lot) => Number.isFinite(lot.units) && lot.units > 0 && DATE.test(lot.received) && DATE.test(lot.expires);

function take(lots: Lot[], units: number): Pick[] {
  const picks: Pick[] = [];
  let left = units;
  for (const lot of lots) {
    if (left <= 0) break;
    const n = Math.min(lot.units, left);
    picks.push({ label: lot.label, units: n });
    left -= n;
  }
  return picks;
}

/**
 * FEFO picks the earliest expiry first (oldest receipt breaks ties); FIFO picks the
 * oldest receipt first. The risk check sells `dailySales` units a day from `today`
 * in FEFO order and reports what is still on hand in each lot when it expires.
 */
export function rotateStock(lots: readonly Lot[], unitsToPick: number, dailySales: number, today: string): RotationResult | null {
  const usable = lots.filter(valid);
  if (usable.length === 0 || !Number.isFinite(unitsToPick) || unitsToPick < 0 || !Number.isFinite(dailySales) || dailySales < 0 || !DATE.test(today)) return null;
  const total = usable.reduce((sum, lot) => sum + lot.units, 0);
  if (unitsToPick > total) return null;

  const byExpiry = [...usable].sort((a, b) => dayNumber(a.expires) - dayNumber(b.expires) || dayNumber(a.received) - dayNumber(b.received));
  const byReceipt = [...usable].sort((a, b) => dayNumber(a.received) - dayNumber(b.received) || dayNumber(a.expires) - dayNumber(b.expires));

  const start = dayNumber(today);
  let sold = 0;
  const atRisk: RotationResult['atRisk'] = [];
  for (const lot of byExpiry) {
    const days = Math.max(0, dayNumber(lot.expires) - start);
    const canSell = Math.max(0, dailySales * days - sold);
    const fromLot = Math.min(lot.units, canSell);
    sold += fromLot;
    const unitsLeft = Math.round(lot.units - fromLot);
    if (unitsLeft > 0) atRisk.push({ label: lot.label, expires: lot.expires, unitsLeft });
  }
  return { fefo: take(byExpiry, unitsToPick), fifo: take(byReceipt, unitsToPick), atRisk };
}

export const fefoFaqs = [
  {
    question: 'What is FEFO?',
    answer: 'FEFO stands for first expired, first out. When you pick an order, you take the stock that expires soonest, whatever order it arrived in. It is the standard rotation rule for food, drinks, cosmetics, supplements and medicine.',
  },
  {
    question: 'What is the difference between FEFO and FIFO?',
    answer: 'FIFO (first in, first out) picks the oldest receipt first. FEFO picks the earliest expiry date first. They give the same answer when every delivery has a longer shelf life than the one before. They differ when a newer delivery expires sooner, which is common with mixed suppliers, short-dated stock and returns.',
  },
  {
    question: 'What is stock rotation?',
    answer: 'Stock rotation is the practice of moving older or sooner-expiring stock to the front so it sells or gets used first. It cuts spoilage, write-offs and the risk of shipping an expired product. FIFO and FEFO are the two common rules for it.',
  },
  {
    question: 'Is FEFO the same as FIFO costing?',
    answer: 'No. FEFO is about which physical units you pick. FIFO costing is an accounting method for which purchase cost goes to cost of goods sold. You can pick by FEFO and still cost by FIFO or average cost.',
  },
  {
    question: 'What do you need to run FEFO?',
    answer: 'A lot or batch number and an expiry date for every receipt, stock tracked by lot and location, and pickers who are told which lot to take. On paper that means labelled shelves and a lot log. In software it means the system suggests the lot.',
  },
  {
    question: 'How do I know which stock will expire before it sells?',
    answer: 'Sell your daily rate in expiry order and see what is left in each lot on its expiry date. The calculator on this page does that. Anything still on hand is at risk: discount it, move it to a faster channel, or order less next time.',
  },
  {
    question: 'Does Spark Inventory support FEFO?',
    answer: 'Yes. Spark tracks lot and expiry date on stock, and when it picks the oldest stock first it takes the earliest expiry, then the oldest receipt. Stock nearing expiry is flagged so you can act before it has to be written off.',
  },
] as const;
