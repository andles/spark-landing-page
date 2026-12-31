// Invoice math and copy for the free invoice template page. Every value is
// typed in by the visitor; nothing here is Spark data.

import { addCalendarDays, amount, cents } from './lineMath';

/** Payment terms the builder offers, with the days until the invoice is due. */
export const paymentTerms = [
  { label: 'Due on receipt', days: 0 },
  { label: 'Net 7', days: 7 },
  { label: 'Net 15', days: 15 },
  { label: 'Net 30', days: 30 },
  { label: 'Net 45', days: 45 },
  { label: 'Net 60', days: 60 },
] as const;

/** The due date: the invoice day plus the terms' days, as a bare YYYY-MM-DD. */
export const invoiceDueDate = addCalendarDays;

export interface InvoiceBalance {
  /** Payments and deposits already received. */
  paid: number;
  /** What the customer still owes; never below zero. */
  balanceDue: number;
  /** How much the payments exceed the total, to refund or hold as credit. */
  overpaid: number;
}

/** What is left to pay once deposits and payments are taken off the total. */
export function invoiceBalance(total: number, paid: number): InvoiceBalance {
  const owed = amount(total);
  const received = cents(amount(paid));
  return { paid: received, balanceDue: cents(Math.max(owed - received, 0)), overpaid: cents(Math.max(received - owed, 0)) };
}

/** What an invoice carries, shown as a checklist on the page. */
export const invoiceFields = [
  { name: 'The word "Invoice", a unique number and the invoice date', why: 'Number invoices in one unbroken series (INV-1001, INV-1002). Customers and accountants find them by number.' },
  { name: 'Your business name, address and contact', why: 'Who is asking to be paid. Add your tax or registration number where your state or country requires it.' },
  { name: 'Bill to, and ship to if different', why: 'The customer and the address on their account, plus where the goods went.' },
  { name: 'Customer PO or order number', why: 'Many buyers only pay an invoice they can match to their purchase order.' },
  { name: 'SKU, description, quantity, unit price per line', why: 'Exactly what was delivered, at the price agreed. Bill what shipped, not what was ordered.' },
  { name: 'Discounts, tax, shipping and the total', why: 'Show each so the customer can check the math against the quote or order.' },
  { name: 'Payment terms and due date', why: 'Net 30 means due 30 days after the invoice date. Print the date itself so nobody has to count.' },
  { name: 'Deposits received and balance due', why: 'Credit any deposit or part payment, so the amount to pay is the last number on the page.' },
  { name: 'How to pay', why: 'Bank transfer details, a payment link or where to mail a check, plus any late fee.' },
] as const;

export const invoiceFaqs = [
  {
    question: 'What should be on an invoice?',
    answer: 'An invoice needs the word "Invoice", a unique invoice number, the invoice date, your business details, the customer’s billing details, each item or service with quantity, unit price and amount, any discounts, tax and shipping, the total, payment terms with the due date, and how to pay. Add the customer’s PO number if they gave you one.',
  },
  {
    question: 'How do I make an invoice for free?',
    answer: 'Fill in the invoice builder on this page and print it or save it as a PDF, or download the free Excel invoice template. Both calculate line amounts, discounts, tax, shipping, the total and the balance due for you. Nothing you type is stored or sent anywhere.',
  },
  {
    question: 'How do I number invoices?',
    answer: 'Use one sequence that never repeats or skips, such as INV-1001, INV-1002. A prefix by year (2027-001) also works. Never reuse a number, even for a canceled invoice: cancel it with a credit note instead, so the series stays complete for your accountant.',
  },
  {
    question: 'What does Net 30 mean on an invoice?',
    answer: 'Net 30 means the full amount is due 30 days after the invoice date. Net 15 and Net 60 work the same way, and "due on receipt" means pay now. The builder on this page works out the due date from the invoice date and the terms you pick.',
  },
  {
    question: 'What is the difference between an invoice and a receipt?',
    answer: 'An invoice asks to be paid and shows what is owed and when. A receipt confirms that payment was received. Many businesses send the invoice first, then mark it paid or send a receipt once the money arrives.',
  },
  {
    question: 'What is the difference between an invoice and a sales order?',
    answer: 'A sales order confirms what you will deliver, before it ships. The invoice comes when the goods ship and asks to be paid for what was delivered. See the free sales order template for the step before the invoice.',
  },
  {
    question: 'Can I edit an invoice after sending it?',
    answer: 'Once a customer has an invoice, avoid editing it. Issue a credit note to reduce or cancel it, and a new invoice for anything extra, so both sides’ records match.',
  },
  {
    question: 'How does Spark Inventory create invoices?',
    answer: 'In Spark Inventory you generate an invoice from a sales order. It bills every shipped unit not yet invoiced, priced as the order lines are. Issuing it numbers it and sends it to your connected accounting. When the customer pays, record the payment, including part payments, and the invoice shows as paid once it is covered, or overdue if it is unpaid past its due date.',
  },
] as const;
