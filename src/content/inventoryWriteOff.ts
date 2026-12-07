// Write-off and write-down math for the inventory write-off calculator page.
// Every input is a hypothetical the visitor types in; nothing here is Spark data.
//
// Write-off (stock is worthless or gone) = quantity × unit cost.
// Write-down (stock is worth less than it cost) = quantity × (unit cost − net
// realizable value per unit), where NRV = expected selling price − costs to sell.
// Nothing is written down when NRV is at or above cost.

export interface WriteOffInput {
  quantity: number;
  unitCost: number;
  /** Optional: expected selling price per unit. NaN when blank (treated as a full write-off). */
  sellingPrice: number;
  /** Optional: costs to finish and sell per unit (discounts, freight, fees). NaN when blank. */
  costToSell: number;
}

export interface WriteOffResult {
  kind: 'write-off' | 'write-down' | 'none';
  bookValue: number;
  /** Net realizable value per unit, never below zero. */
  nrvPerUnit: number;
  /** The loss to record. Zero when kind is 'none'. */
  amount: number;
  /** What the stock is carried at afterwards. */
  newValue: number;
}

export type WriteOffOutcome = { ok: true; result: WriteOffResult } | { ok: false; reason: 'missing' };

const finite = (n: number) => typeof n === 'number' && Number.isFinite(n);
const cents = (n: number) => Math.round(n * 100) / 100;

export function calculateWriteOff(input: WriteOffInput): WriteOffOutcome {
  if (!finite(input.quantity) || !finite(input.unitCost) || input.quantity <= 0 || input.unitCost < 0) return { ok: false, reason: 'missing' };
  const bookValue = cents(input.quantity * input.unitCost);
  if (!finite(input.sellingPrice) || input.sellingPrice <= 0) {
    return { ok: true, result: { kind: 'write-off', bookValue, nrvPerUnit: 0, amount: bookValue, newValue: 0 } };
  }
  const nrvPerUnit = Math.max(0, input.sellingPrice - (finite(input.costToSell) && input.costToSell > 0 ? input.costToSell : 0));
  if (nrvPerUnit >= input.unitCost) {
    return { ok: true, result: { kind: 'none', bookValue, nrvPerUnit, amount: 0, newValue: bookValue } };
  }
  const newValue = cents(input.quantity * nrvPerUnit);
  const amount = cents(bookValue - newValue);
  return { ok: true, result: { kind: newValue === 0 ? 'write-off' : 'write-down', bookValue, nrvPerUnit, amount, newValue } };
}

export const writeOffReasons = [
  { name: 'Damaged or spoiled', why: 'Broken in the warehouse, damaged in transit, expired or spoiled. Usually a full write-off unless it can be sold as seconds.' },
  { name: 'Lost or stolen', why: 'Stock the count cannot find. Recorded when a physical count comes in below the books; see shrinkage.' },
  { name: 'Obsolete', why: 'Old models, discontinued lines or packaging that changed. Often written down to what a liquidator will pay, not off entirely.' },
  { name: 'Slow-moving or excess', why: 'More than you can sell at full price. Written down when you expect to sell it below cost.' },
  { name: 'Scrapped in production', why: 'Materials lost or ruined while making finished goods, beyond the scrap already built into the bill of materials.' },
] as const;

export const writeOffFaqs = [
  {
    question: 'What is an inventory write-off?',
    answer: 'An inventory write-off removes stock from your books because it has no value left: it was damaged, spoiled, lost, stolen or became unsellable. The cost of that stock moves from the inventory asset on the balance sheet to an expense on the income statement.',
  },
  {
    question: 'What is the difference between a write-off and a write-down?',
    answer: 'A write-off takes the stock’s whole value off the books. A write-down reduces it to what you can still get for it, because it is worth less than it cost but not nothing. Selling 200 units that cost $15 for $9 each, less $1 to sell, is a $1,400 write-down; throwing them away is a $3,000 write-off.',
  },
  {
    question: 'What is the journal entry for an inventory write-off?',
    answer: 'Debit an expense account, such as inventory write-off expense, loss on inventory or cost of goods sold, and credit inventory, for the cost of the stock. For example: Dr Inventory write-off expense $3,000, Cr Inventory $3,000. A write-down uses the same entry for the amount of the write-down only.',
  },
  {
    question: 'Does an inventory write-off go to cost of goods sold?',
    answer: 'Small, routine write-offs are usually recorded in cost of goods sold. Large or unusual ones are often kept in a separate expense line, such as loss on inventory write-down, so they do not distort your gross margin. Pick one approach with your accountant and use it every time.',
  },
  {
    question: 'What is net realizable value?',
    answer: 'Net realizable value (NRV) is what you expect to get for the stock, less the costs to finish and sell it: discounts, freight, commissions and fees. Under the lower of cost or NRV rule, inventory is written down when NRV falls below what it cost.',
  },
  {
    question: 'When should inventory be written down?',
    answer: 'When you expect to sell it for less than it cost once selling costs are taken off: obsolete models, damaged packaging, expiring stock, or excess you will have to clear at a discount. Review slow-moving and aging stock at least at every count or period end.',
  },
  {
    question: 'Is an inventory write-off tax deductible?',
    answer: 'Generally the cost of inventory you write off reduces taxable income, because it is no longer in ending inventory and so ends up in cost of goods sold or an expense. The rules on evidence and timing depend on your tax jurisdiction, so check with your accountant, and keep a record of what was written off and why.',
  },
  {
    question: 'How does Spark Inventory record write-offs?',
    answer: 'In Spark, you remove stock with a reason, such as damage, shrinkage or scrap, and Spark records the inventory-decrease accounting entry along with it. With QuickBooks Online, Xero or Zoho Books connected, inventory adjustments are posted to your ledger. Count adjustments are recorded the same way.',
  },
] as const;
