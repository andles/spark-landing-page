// Perpetual vs periodic inventory math for the public comparison page. Every
// input is a hypothetical the visitor types in; nothing here is a Spark result.

export interface PeriodInput {
  beginningUnits: number;
  purchasedUnits: number;
  /** Units recorded as sold during the period. */
  soldUnits: number;
  /** Units found by the physical count at period end. */
  countedUnits: number;
  /** Cost per unit (one cost keeps the comparison about the systems, not the costing method). */
  unitCost: number;
}

export interface PeriodResult {
  availableUnits: number;
  perpetual: { bookUnits: number; cogs: number; shrinkUnits: number; shrinkCost: number; endingInventory: number };
  periodic: { cogs: number; impliedUnitsOut: number; endingInventory: number };
}

const money = (value: number) => Math.round(value * 100) / 100;
const ok = (value: number) => Number.isFinite(value) && value >= 0;

export function comparePerpetualPeriodic(input: PeriodInput): PeriodResult | null {
  const { beginningUnits, purchasedUnits, soldUnits, countedUnits, unitCost } = input;
  if (![beginningUnits, purchasedUnits, soldUnits, countedUnits, unitCost].every(ok)) return null;
  const availableUnits = beginningUnits + purchasedUnits;
  if (soldUnits > availableUnits || countedUnits > availableUnits) return null;

  const bookUnits = availableUnits - soldUnits;
  const shrinkUnits = bookUnits - countedUnits;
  const impliedUnitsOut = availableUnits - countedUnits;
  return {
    availableUnits,
    perpetual: {
      bookUnits,
      cogs: money(soldUnits * unitCost),
      shrinkUnits,
      shrinkCost: money(shrinkUnits * unitCost),
      endingInventory: money(countedUnits * unitCost),
    },
    periodic: {
      cogs: money(impliedUnitsOut * unitCost),
      impliedUnitsOut,
      endingInventory: money(countedUnits * unitCost),
    },
  };
}

export const systemFaqs = [
  {
    question: 'What is a perpetual inventory system?',
    answer: 'A perpetual inventory system updates stock on hand and cost of goods sold every time stock moves: each receipt, sale, transfer and adjustment. You always have a running book balance, and physical counts are used to check it.',
  },
  {
    question: 'What is a periodic inventory system?',
    answer: 'A periodic inventory system does not track stock between counts. Purchases go to a purchases account, and at the end of the period you count what is left and work out cost of goods sold as beginning inventory + purchases − ending inventory.',
  },
  {
    question: 'What is the main difference between perpetual and periodic inventory?',
    answer: 'Timing. Perpetual records each movement as it happens, so you know stock levels and COGS at any moment. Periodic only knows them after a physical count, so between counts you are estimating.',
  },
  {
    question: 'Which is better, perpetual or periodic?',
    answer: 'Perpetual, for most businesses that sell more than a handful of SKUs. It shows stock levels in time to reorder, and it separates shrinkage from sales. Periodic can work for a very small shop with few items and simple books, where a count each month or quarter is enough.',
  },
  {
    question: 'How does each system handle shrinkage?',
    answer: 'In a perpetual system, a count that comes in below the book balance shows the gap as shrinkage you can investigate. In a periodic system, missing units are simply counted as sold, so shrinkage is hidden inside cost of goods sold.',
  },
  {
    question: 'Do you still need physical counts with a perpetual system?',
    answer: 'Yes. Counts catch theft, damage and receiving or picking errors. Most perpetual users replace one big annual count with cycle counts of a few items each day or week.',
  },
  {
    question: 'Which costing methods work with each system?',
    answer: 'FIFO, LIFO and weighted average can be used with either. FIFO gives the same answer under both; LIFO and average cost can differ because perpetual costs each sale from what is on hand at that moment.',
  },
  {
    question: 'Is Spark Inventory a perpetual inventory system?',
    answer: 'Yes. Spark updates stock by location as you receive purchase orders, ship sales, transfer and adjust, costs each shipment by FIFO or average cost, and supports cycle counts to check the book balance against the shelf.',
  },
] as const;
