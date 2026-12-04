// Inventory shrinkage math for the shrinkage calculator page. Every input is
// a hypothetical the visitor types in; nothing here is Spark data.
//
// Shrinkage = book (recorded) inventory − physical (counted) inventory.
// Shrinkage rate = shrinkage ÷ net sales × 100 (the usual retail measure),
// or shrinkage ÷ book inventory × 100 (the share of stock that went missing).

export interface ShrinkageInput {
  /** Inventory value your records say you hold, at cost. */
  bookValue: number;
  /** Inventory value found by the physical count, at cost. */
  countedValue: number;
  /** Optional: net sales for the same period. NaN when blank. */
  netSales: number;
  /** Optional: gross margin percent, to show the sales needed to earn the loss back. NaN when blank. */
  grossMarginPct: number;
}

export interface ShrinkageResult {
  /** Positive when stock is missing; negative when the count found more than the records. */
  shrinkage: number;
  /** Shrinkage as a percent of book inventory. */
  pctOfInventory: number;
  /** Shrinkage as a percent of net sales. Null when sales are blank or zero. */
  pctOfSales: number | null;
  /** Sales needed to earn the loss back at the margin given. Null without a margin above zero or when nothing is missing. */
  salesToRecover: number | null;
}

export type ShrinkageOutcome = { ok: true; result: ShrinkageResult } | { ok: false; reason: 'missing' | 'no-inventory' };

const finite = (n: number) => typeof n === 'number' && Number.isFinite(n);

export function calculateShrinkage(input: ShrinkageInput): ShrinkageOutcome {
  if (!finite(input.bookValue) || !finite(input.countedValue) || input.bookValue < 0 || input.countedValue < 0) {
    return { ok: false, reason: 'missing' };
  }
  if (input.bookValue === 0) return { ok: false, reason: 'no-inventory' };
  const shrinkage = input.bookValue - input.countedValue;
  const sales = finite(input.netSales) && input.netSales > 0 ? input.netSales : null;
  const margin = finite(input.grossMarginPct) && input.grossMarginPct > 0 && input.grossMarginPct <= 100 ? input.grossMarginPct : null;
  return {
    ok: true,
    result: {
      shrinkage,
      pctOfInventory: (shrinkage / input.bookValue) * 100,
      pctOfSales: sales === null ? null : (shrinkage / sales) * 100,
      salesToRecover: margin === null || shrinkage <= 0 ? null : shrinkage / (margin / 100),
    },
  };
}

export const shrinkageCauses = [
  { name: 'Theft by shoppers', why: 'Shoplifting and organized retail crime. Shows up as missing units of small, high-value items near exits.' },
  { name: 'Theft by staff or partners', why: 'Stock taken from the back room, the dock or a delivery. Often caught by comparing receipts with what the supplier invoiced.' },
  { name: 'Admin and paperwork errors', why: 'Receiving the wrong quantity, scanning the wrong SKU, unit-of-measure mix-ups, and sales or returns that never posted.' },
  { name: 'Damage and spoilage', why: 'Broken, expired or spoiled stock thrown away without being recorded as a write-off.' },
  { name: 'Supplier and shipping shortfalls', why: 'Short deliveries accepted as complete, or goods lost in transit between locations.' },
] as const;

export const shrinkageFaqs = [
  {
    question: 'What is inventory shrinkage?',
    answer: 'Inventory shrinkage is the difference between the stock your records say you have and the stock you actually count. It covers anything that left without being sold or recorded: theft, damage, spoilage, supplier short shipments and paperwork mistakes. It is usually measured at cost, for a period that ends with a physical count.',
  },
  {
    question: 'What is the inventory shrinkage formula?',
    answer: 'Shrinkage = book inventory − physical inventory. Shrinkage rate = shrinkage ÷ net sales × 100. For example, if your records show $120,000 of stock at cost and the count finds $116,400, shrinkage is $3,600. On $240,000 of net sales for the period, that is a 1.5% shrinkage rate.',
  },
  {
    question: 'Should shrinkage be a percent of sales or of inventory?',
    answer: 'Retailers usually report shrinkage as a percent of sales, because that makes it easy to compare stores of different sizes and periods of different lengths. Shrinkage as a percent of inventory tells you what share of the stock went missing. Both use the same dollar figure; pick one and use it every time so the trend means something.',
  },
  {
    question: 'What is a normal inventory shrinkage rate?',
    answer: 'Retail shrinkage is commonly reported in the low single digits as a percent of sales, but it varies a lot by sector, store and product. Small, valuable and easy-to-resell goods run higher; bulky or low-value goods run lower. Your own trend from count to count is a better guide than an industry average.',
  },
  {
    question: 'How much in sales does it take to make up for shrinkage?',
    answer: 'Divide the shrinkage by your gross margin. At a 40% margin, $3,600 of missing stock takes $9,000 of extra sales to earn back, because only 40 cents of each sales dollar is gross profit. That is why small shrinkage rates still matter.',
  },
  {
    question: 'How do you record inventory shrinkage?',
    answer: 'Adjust inventory down to the counted quantity and record the difference as an expense, usually inside cost of goods sold or as a separate inventory shrinkage account. Record a reason with each adjustment (damage, theft, count correction) so you can see where losses come from.',
  },
  {
    question: 'How can you reduce inventory shrinkage?',
    answer: 'Count often, especially your highest-value and fastest-moving items, so losses are caught while the cause is still visible. Receive every delivery against its purchase order, record damage and write-offs as they happen, limit back-room access, and investigate any SKU whose counts keep coming up short.',
  },
  {
    question: 'How does Spark Inventory help with shrinkage?',
    answer: 'In Spark, a count sets a location’s on-hand to what was counted, and removing stock records a reason such as damage or shrinkage along with the inventory-decrease accounting entry. Each item keeps a movement log of receipts, sales, adjustments and transfers, and purchase orders are received line by line, so short deliveries are flagged instead of becoming shrink.',
  },
] as const;
