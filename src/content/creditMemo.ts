// Credit math and copy for the free credit memo template page. Every value is
// typed in by the visitor; nothing here is Spark data.

export interface CreditMemoLine {
  quantity: number;
  unitPrice: number;
  /** Discount the line was sold at, in percent, so the credit matches what was charged. */
  discountPct: number;
}

export interface CreditMemoTotals {
  /** quantity × unit price less the line discount, rounded to cents. Same order as the lines. */
  lineCredits: number[];
  subtotal: number;
  tax: number;
  totalCredit: number;
  /** What the customer still owes on the original invoice after this credit; null when no invoice total was given. */
  balanceAfter: number | null;
  /** Credit beyond the invoice total, owed back to the customer as a refund or credit balance. */
  excessCredit: number;
}

const amount = (value: number) => (Number.isFinite(value) && value > 0 ? value : 0);
const cents = (value: number) => Math.round(value * 100) / 100;

/**
 * Totals a credit memo. Each line is credited at the price it was sold for:
 * quantity × unit price, less its discount (capped at 100%). Tax is credited at
 * the same rate. With the original invoice total, also works out the balance
 * left to pay and any credit beyond it. Blank or negative values count as zero.
 */
export function calculateCreditMemo(lines: readonly CreditMemoLine[], taxRatePct: number, invoiceTotal?: number): CreditMemoTotals {
  const lineCredits = lines.map((line) => cents(amount(line.quantity) * amount(line.unitPrice) * (1 - Math.min(amount(line.discountPct), 100) / 100)));
  const subtotal = cents(lineCredits.reduce((sum, value) => sum + value, 0));
  const tax = cents(subtotal * (Math.min(amount(taxRatePct), 100) / 100));
  const totalCredit = cents(subtotal + tax);
  const hasInvoice = invoiceTotal !== undefined && Number.isFinite(invoiceTotal) && invoiceTotal > 0;
  const invoice = hasInvoice ? invoiceTotal : 0;
  return {
    lineCredits,
    subtotal,
    tax,
    totalCredit,
    balanceAfter: hasInvoice ? cents(Math.max(invoice - totalCredit, 0)) : null,
    excessCredit: hasInvoice ? cents(Math.max(totalCredit - invoice, 0)) : 0,
  };
}

/** Reasons a seller issues a credit memo, used in the form's select. */
export const creditMemoReasons = ['Returned goods', 'Damaged in transit', 'Pricing error', 'Short shipment', 'Discount or allowance', 'Billed twice'] as const;

/** Credit memo vs debit memo vs refund, shown as a table on the page. */
export const creditVsDebit = [
  { aspect: 'Issued by', credit: 'The seller', debit: 'The buyer (or the seller, to bill extra)' },
  { aspect: 'Effect on the invoice', credit: 'Lowers what the customer owes', debit: 'Raises the amount, or asks the seller to lower it' },
  { aspect: 'Typical cause', credit: 'Returns, damage, overcharges, allowances', debit: 'Undercharges, extra freight, goods returned to a supplier' },
  { aspect: 'Seller’s books', credit: 'Reduces sales and accounts receivable', debit: 'Increases accounts receivable' },
  { aspect: 'Money moves?', credit: 'No. It is applied to an invoice; a refund is a separate payment', debit: 'No. It adjusts what is owed' },
] as const;

/** The seller’s journal entry for a credit memo on returned goods, shown on the page. */
export const creditMemoJournal = [
  { account: 'Sales returns and allowances', debit: 'Credit subtotal', credit: '' },
  { account: 'Sales tax payable', debit: 'Tax on the credit', credit: '' },
  { account: 'Accounts receivable', debit: '', credit: 'Total credit' },
] as const;

export const creditMemoFaqs = [
  {
    question: 'What is a credit memo?',
    answer: 'A credit memo (credit memorandum or credit note) is a document a seller issues to reduce the amount a customer owes on an invoice. It names the original invoice, the items or charges being credited, the reason and the amount, and is applied against that invoice or kept as a credit on the customer’s account.',
  },
  {
    question: 'When do you issue a credit memo?',
    answer: 'When the customer was charged more than they should pay: goods were returned, arrived damaged or short, were billed at the wrong price or twice, or you agreed an allowance after the sale. An issued invoice should not be edited or deleted; the credit memo corrects it and leaves a record.',
  },
  {
    question: 'Is a credit memo the same as a credit note?',
    answer: 'Yes. Credit memo is the common US term and credit note the common UK and international one. Both reduce the amount owed on an invoice and are recorded the same way.',
  },
  {
    question: 'What is the difference between a credit memo and a refund?',
    answer: 'A credit memo reduces what the customer owes. If the invoice is unpaid, the credit is applied and the customer pays less. If it was already paid, the credit sits on their account for the next order, or you pay a refund against it. The refund is the money; the credit memo is the document behind it.',
  },
  {
    question: 'What is the difference between a credit memo and a debit memo?',
    answer: 'A credit memo lowers the amount owed on an invoice. A debit memo raises it, for example to bill freight that was left off, or is sent by a buyer asking the seller to lower a bill, such as for goods returned to a supplier.',
  },
  {
    question: 'How is a credit memo recorded in accounting?',
    answer: 'For returned goods, the seller debits sales returns and allowances for the credit subtotal and sales tax payable for the tax, and credits accounts receivable for the total. If the goods went back on the shelf, inventory is debited and cost of goods sold credited for their cost.',
  },
  {
    question: 'How do I make a credit memo in Excel or Google Sheets?',
    answer: 'Download the free Excel credit memo template on this page. Line credits with discounts, tax, the total credit and the balance left on the original invoice calculate themselves. Open it in Google Sheets with File > Import, or fill in the form above and print it as a PDF.',
  },
  {
    question: 'How does Spark Inventory create credit memos?',
    answer: 'In Spark, credit notes come from customer returns. Once a return is received, Spark raises the credit note priced as the lines were sold, with discounts prorated and the tax rate they were sold at, and it syncs to your connected accounting. Sellable units go back into stock and damaged units into scrap.',
  },
] as const;
