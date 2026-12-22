// Stock ledger math for the stock ledger page.
// Every input is a hypothetical the visitor types in; nothing here is Spark data.
//
// A stock ledger lists every receipt and issue of one item in date order with
// a running balance. This one values the balance at weighted average cost:
// a receipt adds its quantity and value and resets the average; an issue
// takes units out at the current average, which stays the same.

export interface LedgerEntry {
  date: string;
  reference: string;
  kind: 'in' | 'out';
  quantity: number;
  /** Unit cost of a receipt. Ignored for issues, which go out at average cost. */
  unitCost: number;
}

export interface LedgerRow extends LedgerEntry {
  /** Cost per unit this line moved at. */
  movedCost: number;
  value: number;
  balanceQty: number;
  averageCost: number;
  balanceValue: number;
}

const ok = (n: number) => Number.isFinite(n) && n >= 0;
const round2 = (n: number) => Math.round(n * 100) / 100;

export function buildLedger(openingQty: number, openingCost: number, entries: LedgerEntry[]): LedgerRow[] | null {
  if (!ok(openingQty) || !ok(openingCost)) return null;
  let qty = openingQty;
  let value = openingQty * openingCost;
  const rows: LedgerRow[] = [];
  for (const e of entries) {
    if (!ok(e.quantity) || e.quantity === 0) return null;
    const average = qty > 0 ? value / qty : 0;
    let movedCost: number;
    if (e.kind === 'in') {
      if (!ok(e.unitCost)) return null;
      movedCost = e.unitCost;
      qty += e.quantity;
      value += e.quantity * e.unitCost;
    } else {
      if (e.quantity > qty) return null;
      movedCost = average;
      qty -= e.quantity;
      value = qty === 0 ? 0 : value - e.quantity * average;
    }
    rows.push({
      ...e,
      movedCost: round2(movedCost),
      value: round2(e.quantity * movedCost),
      balanceQty: qty,
      averageCost: round2(qty > 0 ? value / qty : 0),
      balanceValue: round2(value),
    });
  }
  return rows;
}

const csvCell = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function ledgerCsv(openingQty: number, openingCost: number, rows: LedgerRow[]): string {
  const head = ['Date', 'Reference', 'In', 'Out', 'Unit cost', 'Value', 'Balance qty', 'Average cost', 'Balance value'];
  const opening = ['', 'Opening balance', '', '', '', '', openingQty, round2(openingCost), round2(openingQty * openingCost)];
  const body = rows.map((r) => [r.date, r.reference, r.kind === 'in' ? r.quantity : '', r.kind === 'out' ? r.quantity : '', r.movedCost, r.value, r.balanceQty, r.averageCost, r.balanceValue]);
  return [head, opening, ...body].map((line) => line.map(csvCell).join(',')).join('\n');
}

export const stockLedgerFaqs = [
  {
    question: 'What is a stock ledger?',
    answer: 'A stock ledger is a record of every receipt and issue of an item, in date order, with the running balance after each one. It shows how much is on hand at any point and, when it carries costs, what that stock is worth.',
  },
  {
    question: 'What columns does a stock ledger have?',
    answer: 'Date, reference (the purchase order, sales order or adjustment), quantity in, quantity out, unit cost, the value of the movement, and the running balance in units and value. Many ledgers also record the location and who made the entry.',
  },
  {
    question: 'What is the difference between a stock ledger and a general ledger?',
    answer: 'The general ledger holds the accounts in money, with one inventory asset balance. The stock ledger holds the detail behind it, item by item, in units and value. The total of the stock ledgers should equal the inventory balance in the general ledger.',
  },
  {
    question: 'Which costing method should a stock ledger use?',
    answer: 'The one your books use. Weighted average cost, used in this tool, resets the average with each receipt. FIFO issues units at the cost of the oldest layer still on hand. Use the same method in the ledger and the accounts so they reconcile.',
  },
  {
    question: 'What is the difference between a stock ledger and a stock card or bin card?',
    answer: 'A bin card sits with the stock and records quantities only. A stock card or stock ledger is kept by the office or system and adds costs and values. The two should agree; when they don\'t, a count settles it.',
  },
  {
    question: 'How often should a stock ledger be updated?',
    answer: 'Every time stock moves. A ledger posted in batches at month-end shows the wrong balance most of the month, which leads to oversells and late reorders. Software that posts each receipt and sale as it happens keeps it current.',
  },
  {
    question: 'Does Spark Inventory keep a stock ledger?',
    answer: 'Yes. Spark Inventory logs every receipt, sale, adjustment, move and transfer for each item at each warehouse, with the document, location, quantity, cost, who did it and the running available total. Inventory value comes from the FIFO or average cost of what is on hand.',
  },
];
