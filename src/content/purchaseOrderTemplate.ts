// Totals for the free purchase order template page. Every value is typed in
// by the visitor; nothing here is Spark data.

export interface PurchaseOrderLine {
  sku: string;
  description: string;
  quantity: number;
  unitCost: number;
}

export interface PurchaseOrderTotals {
  /** Line totals in the same order as the lines: quantity × unit cost. */
  lineTotals: number[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  /** Units across every line. */
  units: number;
}

const amount = (value: number | undefined) => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0);

/** Rounds to cents so the printed lines always add up to the printed subtotal. */
const cents = (value: number) => Math.round(value * 100) / 100;

/**
 * Blank, negative or non-numeric quantities and costs count as zero, so a
 * half-filled line never turns the total into NaN. Tax applies to the
 * subtotal only; shipping is added after tax, as most suppliers invoice it.
 */
export function calculatePurchaseOrder(lines: readonly PurchaseOrderLine[], taxPct: number, shipping: number): PurchaseOrderTotals {
  const lineTotals = lines.map((line) => cents(amount(line.quantity) * amount(line.unitCost)));
  const subtotal = cents(lineTotals.reduce((sum, value) => sum + value, 0));
  // subtotal × percent first, then ÷ 100, so 510 × 7.25% rounds to 36.98 the
  // way a calculator does (510 × 0.0725 is 36.97499... in floating point).
  const tax = Math.round(subtotal * amount(taxPct)) / 100;
  const ship = cents(amount(shipping));
  return {
    lineTotals,
    subtotal,
    tax,
    shipping: ship,
    total: cents(subtotal + tax + ship),
    units: lines.reduce((sum, line) => sum + amount(line.quantity), 0),
  };
}

/** Fields every purchase order should carry, shown as a checklist on the page. */
export const purchaseOrderFields = [
  { name: 'PO number', why: 'A unique number you and the supplier quote on the invoice, packing slip and every email, so the three can be matched.' },
  { name: 'Order date and required-by date', why: 'The date you placed it and the day you need it, so a late delivery is visible as late.' },
  { name: 'Supplier name and contact', why: 'Who the order is with and who to chase about it.' },
  { name: 'Ship-to address', why: 'Which warehouse or store receives it, if you have more than one.' },
  { name: 'SKU or supplier part number', why: 'The code both sides use for the item, so nothing is picked by description alone.' },
  { name: 'Quantity and unit of measure', why: 'Units, cases or pallets. "10" means very different things in each.' },
  { name: 'Unit cost and line total', why: 'The price you agreed, which the invoice is checked against.' },
  { name: 'Payment terms', why: 'Net 30, prepaid or on delivery, so accounts payable pays on the right day.' },
  { name: 'Shipping terms and cost', why: 'Who pays freight and when ownership passes (for example FOB origin or destination).' },
  { name: 'Approval', why: 'Who signed it off, so no one orders stock the budget did not plan for.' },
] as const;

export const purchaseOrderFaqs = [
  {
    question: 'What should a purchase order template include?',
    answer: 'A PO number, the order date and the date you need the goods, your company and ship-to address, the supplier’s name and contact, one line per item with SKU, description, quantity, unit of measure and unit cost, the subtotal, tax, shipping and total, payment terms, and who approved it. The free template on this page has all of them.',
  },
  {
    question: 'Is this purchase order template free?',
    answer: 'Yes. Download the Excel file or fill in the form on this page and print it or save it as a PDF. No sign-up is needed, and you can change the logo, columns and terms to suit your business.',
  },
  {
    question: 'How do I use the purchase order template in Google Sheets?',
    answer: 'Download the Excel file, then in Google Sheets choose File, Import, Upload and pick the file. The line totals, subtotal, tax and total formulas carry over. You can also open it in Excel, Numbers or LibreOffice.',
  },
  {
    question: 'How do I number purchase orders?',
    answer: 'Use a simple sequence that never repeats, such as PO-1001, PO-1002, or add the year: PO-2026-0001. Never reuse a number, even for a cancelled order, so every invoice and delivery matches exactly one PO.',
  },
  {
    question: 'What is the difference between a purchase order and an invoice?',
    answer: 'You send a purchase order to a supplier before they ship, to say what you want to buy and at what price. The supplier sends an invoice after they ship, to ask for payment. Checking the invoice against the PO and what you received is called a three-way match. Our guide to purchase order vs invoice covers it in more detail.',
  },
  {
    question: 'Is a purchase order legally binding?',
    answer: 'Once the supplier accepts it, by confirming it in writing or by shipping the goods, a purchase order usually becomes a binding contract for the items, prices and terms on it. Rules vary by country and contract, so ask your own advisor if the terms matter.',
  },
  {
    question: 'How do I know how much to put on a purchase order?',
    answer: 'Start from how fast each item sells and how long the supplier takes to deliver. Order enough to cover the lead time plus your safety stock, minus what you already have on hand and on order. The reorder point and EOQ calculators on this site walk through the math, and Spark Inventory works it out for every SKU.',
  },
  {
    question: 'When should I move from a template to purchase order software?',
    answer: 'When you order from more than a few suppliers, or your team spends time working out quantities, chasing approvals and matching invoices. In Spark Inventory, purchase orders are drafted from each item’s demand forecast and supplier lead time, go through your approval rules, and are emailed to the supplier, and receiving updates stock automatically.',
  },
] as const;
