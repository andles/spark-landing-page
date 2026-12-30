// Quote math and copy for the free quote template page. Every value is typed
// in by the visitor; nothing here is Spark data.

import { amount, cents, discountedLineTotal, percent } from './lineMath';

export interface QuoteLine {
  quantity: number;
  unitPrice: number;
  discountPct: number;
}

export interface QuoteTotals {
  /** quantity × unit price less the line discount, rounded to cents. Same order as the lines. */
  lineTotals: number[];
  /** What the lines come to before discounts. */
  listTotal: number;
  /** Total of the line discounts. */
  discount: number;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
}

/** Totals a quote: discounted lines, then tax on the subtotal, then shipping. */
export function calculateQuote(lines: readonly QuoteLine[], taxRatePct: number, shipping: number): QuoteTotals {
  const lineTotals = lines.map((line) => discountedLineTotal(line.quantity, line.unitPrice, line.discountPct));
  const listTotal = cents(lines.reduce((sum, line) => sum + cents(amount(line.quantity) * amount(line.unitPrice)), 0));
  const subtotal = cents(lineTotals.reduce((sum, value) => sum + value, 0));
  const tax = cents(subtotal * (percent(taxRatePct) / 100));
  const ship = cents(amount(shipping));
  return { lineTotals, listTotal, discount: cents(listTotal - subtotal), subtotal, tax, shipping: ship, total: cents(subtotal + tax + ship) };
}

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * The calendar day a quote expires: the issue day plus a number of days, as a
 * bare YYYY-MM-DD. Pure calendar arithmetic, never through a time zone, so the
 * answer is the same in every browser. Returns '' for a missing or invalid day.
 */
export function quoteValidUntil(issueDate: string, validDays: number): string {
  const match = ISO_DAY.exec(issueDate);
  if (!match) return '';
  const [year, month, day] = match.slice(1).map(Number);
  const start = new Date(Date.UTC(year, month - 1, day));
  if (start.getUTCFullYear() !== year || start.getUTCMonth() !== month - 1 || start.getUTCDate() !== day) return '';
  start.setUTCDate(start.getUTCDate() + Math.floor(amount(validDays)));
  return start.toISOString().slice(0, 10);
}

/** What a quote carries, shown as a checklist on the page. */
export const quoteFields = [
  { name: 'The word "Quote" or "Quotation", a number and a date', why: 'Number quotes on their own series (Q-1001) so the customer can accept one by number and you can find it later.' },
  { name: 'Valid until', why: 'Prices, lead times and availability hold until this day. After it, re-quote. Thirty days is common; volatile costs call for less.' },
  { name: 'Your business and the customer', why: 'Who is offering, who it is for, and a contact on each side.' },
  { name: 'SKU, description, quantity and unit price per line', why: 'Exactly what you will supply, at the price offered.' },
  { name: 'Discounts shown per line', why: 'The list price and the discount side by side make the deal clear and keep the next quote honest.' },
  { name: 'Tax, shipping and the total', why: 'The number the customer approves. Say whether shipping is estimated.' },
  { name: 'Payment terms and lead time', why: 'Net 30, deposit up front, ships in 2 weeks: whatever turns the quote into an order without another email.' },
  { name: 'How to accept', why: 'Sign and return, reply by email or send a PO quoting the number. Make the yes easy.' },
] as const;

/** Quote vs estimate vs proforma invoice vs invoice, shown as a table on the page. */
export const quoteVsOthers = [
  { doc: 'Quote', what: 'A fixed price offer for set goods, valid until a date', binding: 'Becomes binding once the customer accepts it' },
  { doc: 'Estimate', what: 'An approximate price that can change as the work becomes clear', binding: 'Not binding; a guide to the likely cost' },
  { doc: 'Proforma invoice', what: 'A quote laid out as an invoice, for a deposit, financing or customs', binding: 'An offer; nothing is owed until accepted' },
  { doc: 'Invoice', what: 'A bill for goods delivered or sold', binding: 'Payment is due on its terms' },
] as const;

export const quoteFaqs = [
  {
    question: 'What is a quote?',
    answer: 'A quote, or quotation, is a document a seller sends a prospective customer with the fixed price for specific goods or services: the items, quantities, unit prices, discounts, tax, shipping and total, plus the terms and the date the price expires. When the customer accepts it, it becomes the basis of the order.',
  },
  {
    question: 'What should a quote template include?',
    answer: 'A quote number and date, a valid-until date, your business and the customer, each line with SKU, description, quantity, unit price and any discount, the subtotal, tax, shipping and total, payment terms, lead time and how to accept.',
  },
  {
    question: 'What is the difference between a quote and an estimate?',
    answer: 'A quote is a fixed price you commit to if the customer accepts before it expires. An estimate is an approximate figure that can change. Product sellers usually quote, because the items and prices are known.',
  },
  {
    question: 'What is the difference between a quote and a proforma invoice?',
    answer: 'Both are offers made before the sale. A proforma invoice is laid out like the final invoice, with full buyer details and delivery terms, so the buyer can pay a deposit, arrange financing or clear customs. A quote is the everyday price offer. See the proforma invoice template if your buyer needs one.',
  },
  {
    question: 'Is a quote legally binding?',
    answer: 'A quote is an offer. It usually becomes binding when the customer accepts it before the valid-until date, for example by signing it or sending a purchase order that quotes its number. Put your terms and the expiry date on it so the offer has clear limits.',
  },
  {
    question: 'How long should a quote be valid?',
    answer: 'Thirty days is the most common choice. Use less when your costs or exchange rates move fast, more for stable catalog items. The calculator on this page fills in the valid-until day from the issue date and the number of days.',
  },
  {
    question: 'How do I make a quote in Excel or Google Sheets?',
    answer: 'Download the free Excel quote template on this page. Line discounts, the subtotal, tax, total and the valid-until date calculate themselves. Open it in Google Sheets with File > Import, or fill in the form above and print it as a PDF.',
  },
  {
    question: 'How does Spark Inventory handle quotes?',
    answer: 'In Spark you create a quote for a customer and each line is priced from that customer’s price book, with a valid-until date (15 days unless you set one). When the customer accepts, you convert the quote into a sales order or an invoice with the same lines, so nothing is typed twice.',
  },
] as const;
