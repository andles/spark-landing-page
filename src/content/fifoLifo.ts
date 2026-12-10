// FIFO, LIFO and weighted average cost math for the free inventory costing
// calculator. Periodic method: every purchase in the period is known before
// cost of goods sold is worked out. Every value is typed in by the visitor.

export interface CostLayer {
  units: number;
  unitCost: number;
}

export type CostMethod = 'fifo' | 'lifo' | 'average';

export interface MethodResult {
  cogs: number;
  endingInventory: number;
  /** Units taken from each layer, in the same order as the input layers. */
  unitsFromLayer: number[];
}

export type CostingOutcome =
  | { ok: true; totalUnits: number; totalCost: number; unitsSold: number; endingUnits: number; averageCost: number; fifo: MethodResult; lifo: MethodResult; average: MethodResult }
  | { ok: false; reason: 'no-stock' | 'oversold'; totalUnits: number };

const positive = (value: number) => (Number.isFinite(value) && value > 0 ? value : 0);
const cents = (value: number) => Math.round(value * 100) / 100;

function relieve(layers: CostLayer[], unitsSold: number, order: number[]): MethodResult {
  const taken = layers.map(() => 0);
  let left = unitsSold;
  let cogs = 0;
  for (const i of order) {
    if (left <= 0) break;
    const take = Math.min(left, layers[i].units);
    taken[i] = take;
    cogs += take * layers[i].unitCost;
    left -= take;
  }
  const totalCost = layers.reduce((t, l) => t + l.units * l.unitCost, 0);
  return { cogs: cents(cogs), endingInventory: cents(totalCost - cogs), unitsFromLayer: taken };
}

/** Layers are oldest first: beginning inventory, then each purchase in date order. */
export function calculateCosting(rawLayers: readonly CostLayer[], rawUnitsSold: number): CostingOutcome {
  const layers = rawLayers.map((l) => ({ units: positive(l.units), unitCost: positive(l.unitCost) }));
  const totalUnits = layers.reduce((t, l) => t + l.units, 0);
  const unitsSold = positive(rawUnitsSold);
  if (totalUnits === 0) return { ok: false, reason: 'no-stock', totalUnits };
  if (unitsSold > totalUnits) return { ok: false, reason: 'oversold', totalUnits };

  const totalCost = layers.reduce((t, l) => t + l.units * l.unitCost, 0);
  const averageCost = totalCost / totalUnits;
  const indexes = layers.map((_, i) => i);
  const averageCogs = cents(unitsSold * averageCost);
  return {
    ok: true,
    totalUnits,
    totalCost: cents(totalCost),
    unitsSold,
    endingUnits: totalUnits - unitsSold,
    averageCost,
    fifo: relieve(layers, unitsSold, indexes),
    lifo: relieve(layers, unitsSold, [...indexes].reverse()),
    average: { cogs: averageCogs, endingInventory: cents(totalCost - averageCogs), unitsFromLayer: layers.map((l) => (unitsSold * l.units) / totalUnits) },
  };
}

export const costingFaqs = [
  {
    question: 'How do you calculate FIFO?',
    answer: 'Under FIFO (first in, first out), units sold are costed from the oldest stock first. Take the units sold from your beginning inventory, then from each purchase in date order, and add up units × cost for each layer used. What is left at the newest costs is your ending inventory.',
  },
  {
    question: 'How do you calculate LIFO?',
    answer: 'Under LIFO (last in, first out), units sold are costed from the newest purchase first, working backward to older layers. Ending inventory is left at the oldest costs.',
  },
  {
    question: 'How do you calculate weighted average cost?',
    answer: 'Weighted average cost per unit = total cost of goods available for sale ÷ total units available. Cost of goods sold = units sold × that average, and ending inventory = units left × the average.',
  },
  {
    question: 'Which method gives a higher profit when prices are rising?',
    answer: 'FIFO. When costs rise, FIFO charges the older, cheaper units to cost of goods sold, so gross profit and ending inventory are higher. LIFO charges the newest, dearer units first, so profit and taxable income are lower. Weighted average lands in between.',
  },
  {
    question: 'Is LIFO allowed?',
    answer: 'LIFO is allowed under US GAAP and for US taxes, with the IRS LIFO conformity rule: if you use it for taxes you must use it in your financial statements too. It is not allowed under IFRS, which most countries outside the US use. Check with your accountant before choosing or changing a method.',
  },
  {
    question: 'What is the difference between periodic and perpetual FIFO?',
    answer: 'Periodic costing works out cost of goods sold once, at the end of the period, from all purchases in it, which is what this calculator does. Perpetual costing relieves cost at each sale from the stock on hand at that moment. For FIFO the two give the same answer; for LIFO and average cost they can differ.',
  },
  {
    question: 'Can I switch between FIFO and average cost?',
    answer: 'You can, but a change in method usually needs a reason, has to be applied consistently from then on, and for US taxes needs IRS approval (Form 3115). Pick the method that fits how your stock actually moves and stay with it.',
  },
  {
    question: 'Which costing methods does Spark Inventory use?',
    answer: 'Spark tracks cost per item using FIFO by default, or average cost if you choose it for an item. When a sale ships, Spark relieves the cost from the oldest FIFO layers first, or at the running average, and posts the cost of goods sold to QuickBooks Online, Xero or Zoho Books when one is connected.',
  },
] as const;
