// Line math and copy for the free sales order template page. Every value is
// typed in by the visitor; nothing here is Spark data.

export interface SalesOrderLine {
  sku: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface SalesOrderTotals {
  /** quantity × unit price per line, rounded to cents. Same order as the lines. */
  lineTotals: number[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
}

const amount = (value: number | undefined) => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0);
const cents = (value: number) => Math.round(value * 100) / 100;

/** Blank, negative or non-numeric values count as zero, so a half-filled line never shows NaN. */
export function calculateSalesOrder(lines: readonly SalesOrderLine[], taxRatePct: number, shipping: number): SalesOrderTotals {
  const lineTotals = lines.map((line) => cents(amount(line.quantity) * amount(line.unitPrice)));
  const subtotal = cents(lineTotals.reduce((sum, value) => sum + value, 0));
  const tax = cents(subtotal * (Math.min(amount(taxRatePct), 100) / 100));
  const ship = cents(amount(shipping));
  return { lineTotals, subtotal, tax, shipping: ship, total: cents(subtotal + tax + ship) };
}

/** What a sales order carries, shown as a checklist on the page. */
export const salesOrderFields = [
  { name: 'Sales order number and date', why: 'The number everyone uses for this order, from the warehouse to the invoice.' },
  { name: 'Customer and their PO number', why: 'B2B customers often send their own purchase order. Put its number on yours so they can match the two.' },
  { name: 'Bill-to and ship-to addresses', why: 'Who pays and where the goods go. They are often different for wholesale customers.' },
  { name: 'Requested ship date', why: 'When the customer needs it, so the warehouse knows what to pick first.' },
  { name: 'Payment terms', why: 'Net 30, due on receipt, deposit up front. Agree them now so the invoice holds no surprises.' },
  { name: 'Shipping method', why: 'Carrier, service and who pays freight.' },
  { name: 'SKU, description, quantity and unit price per line', why: 'Exactly what was agreed, at the price agreed.' },
  { name: 'Subtotal, tax, shipping and total', why: 'The amount the customer confirms. The invoice should match it, or explain why not.' },
] as const;

/** The sales order versus invoice comparison table. */
export const salesOrderVsInvoice = [
  { aspect: 'Purpose', salesOrder: 'Confirms what you will deliver, at what price', invoice: 'Asks the customer to pay for what was delivered' },
  { aspect: 'When', salesOrder: 'When the customer orders, before anything ships', invoice: 'When the goods ship, or on the agreed billing date' },
  { aspect: 'Who uses it', salesOrder: 'Sales, the warehouse and the customer', invoice: 'Accounting and the customer’s accounts payable team' },
  { aspect: 'Quantities', salesOrder: 'What was ordered', invoice: 'What was actually delivered' },
  { aspect: 'Accounting', salesOrder: 'No entry; nothing is owed yet', invoice: 'Records revenue and an account receivable' },
  { aspect: 'Payment terms', salesOrder: 'Agreed', invoice: 'Applied, with a due date' },
] as const;

export const salesOrderFaqs = [
  {
    question: 'What is a sales order?',
    answer: 'A sales order is the document a seller creates when a customer places an order. It confirms the items, quantities, prices, delivery date and payment terms, and tells the warehouse what to pick and ship. It is issued before the goods ship and before the customer is billed.',
  },
  {
    question: 'What is the difference between a sales order and an invoice?',
    answer: 'A sales order confirms what you will deliver; an invoice asks to be paid for what you delivered. The sales order comes first, when the customer orders, and records nothing in your books. The invoice comes when the goods ship, records the revenue, and shows the amount due and the due date.',
  },
  {
    question: 'What is the difference between a sales order and a purchase order?',
    answer: 'They are two sides of the same deal. The buyer sends a purchase order to say what they want to buy. The seller answers with a sales order to confirm what they will supply. Each side keeps its own number, so a good sales order lists the customer’s PO number too.',
  },
  {
    question: 'Is a sales order legally binding?',
    answer: 'A sales order the customer has accepted, or one that confirms their purchase order, is usually treated as the agreement for that sale. The details depend on your terms and where you trade, so put your terms of sale on the order or link to them.',
  },
  {
    question: 'What should be on a sales order?',
    answer: 'The sales order number and date, the customer and their PO number, bill-to and ship-to addresses, the requested ship date, payment terms, the shipping method, each line’s SKU, description, quantity and unit price, and the subtotal, tax, shipping and total.',
  },
  {
    question: 'Can a sales order and an invoice have different amounts?',
    answer: 'Yes, when the delivery differs from the order. If 10 were ordered and 8 shipped, the invoice bills for 8 and the other 2 stay on the sales order as backordered. Price changes agreed after the order should be written on the order too, so the two documents can be reconciled.',
  },
  {
    question: 'How do I make a sales order in Excel or Google Sheets?',
    answer: 'Download the free Excel template on this page. It has your business, bill-to and ship-to blocks, order details, and a line table where line totals, the subtotal, tax and total calculate themselves. Open it in Google Sheets with File > Import, then send it as a PDF.',
  },
  {
    question: 'How does Spark Inventory handle sales orders?',
    answer: 'In Spark, a quote can be converted into a sales order, which is picked, packed and shipped from the warehouse on the web or by scanning on the mobile app. Invoices are created from the sales order and payments are recorded against them, and invoices sync to QuickBooks Online when it is connected.',
  },
] as const;
