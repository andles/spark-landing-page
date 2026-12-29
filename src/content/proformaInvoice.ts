// Deposit math and copy for the free proforma invoice template page. Line,
// tax and shipping totals come from calculateSalesOrder: a proforma invoice
// prices the order the same way. Every value is typed in by the visitor.

export interface DepositSplit {
  /** Amount asked for up front, rounded to cents. */
  deposit: number;
  /** What is left to pay before or on delivery. */
  balance: number;
}

const cents = (value: number) => Math.round(value * 100) / 100;

/**
 * Splits a proforma total into the deposit asked for up front and the balance.
 * A blank, negative or non-numeric percent means no deposit; anything above
 * 100 is capped at the full amount.
 */
export function depositSplit(total: number, depositPct: number): DepositSplit {
  const safeTotal = Number.isFinite(total) && total > 0 ? total : 0;
  const pct = Number.isFinite(depositPct) && depositPct > 0 ? Math.min(depositPct, 100) : 0;
  const deposit = cents(safeTotal * (pct / 100));
  return { deposit, balance: cents(safeTotal - deposit) };
}

/** What a proforma invoice carries, shown as a checklist on the page. */
export const proformaInvoiceFields = [
  { name: 'The words "Proforma invoice", a number and a date', why: 'So nobody books it as a bill. Number it on its own series, apart from your invoices.' },
  { name: 'Valid until', why: 'Prices and availability hold until this date. After it, send a new one.' },
  { name: 'Seller and buyer, with addresses', why: 'Who is selling, who is buying and where the goods go. Banks and customs brokers check these match the final invoice.' },
  { name: 'SKU, description, quantity and unit price per line', why: 'Exactly what the buyer is agreeing to, at the quoted price.' },
  { name: 'Subtotal, tax, shipping and total', why: 'The amount the buyer pays or arranges financing for.' },
  { name: 'Payment terms and any deposit', why: 'For example 30% deposit to confirm, balance before shipment.' },
  { name: 'Delivery terms', why: 'Shipping method and, for international orders, the Incoterm (EXW, FOB, DDP) that says who pays freight and duty.' },
  { name: 'Country of origin and weights, when shipping abroad', why: 'Importers use the proforma to get licenses, letters of credit or customs pre-clearance.' },
] as const;

/** The proforma versus commercial invoice comparison table. */
export const proformaVsCommercial = [
  { aspect: 'Purpose', proforma: 'A quote in invoice form, so the buyer can commit, pay a deposit or arrange financing', commercial: 'The bill for goods that were sold and shipped' },
  { aspect: 'When', proforma: 'Before the sale is final, usually before anything ships', commercial: 'When the goods ship, or on the agreed billing date' },
  { aspect: 'Payment', proforma: 'Nothing is owed until the buyer accepts; a deposit may be asked for', commercial: 'Payment is due on the stated terms' },
  { aspect: 'Accounting', proforma: 'No entry in your books', commercial: 'Records revenue and an account receivable' },
  { aspect: 'Can it change?', proforma: 'Yes, until accepted. Send a revised one', commercial: 'No. Corrections need a credit note' },
  { aspect: 'Customs', proforma: 'Used for import licenses and pre-clearance', commercial: 'Used to clear the goods and assess duty' },
] as const;

export const proformaInvoiceFaqs = [
  {
    question: 'What is a proforma invoice?',
    answer: 'A proforma invoice is a preliminary invoice a seller sends before a sale is final. It lists the items, quantities, prices, shipping and terms the buyer will pay if they go ahead. It is not a demand for payment and is not recorded in the accounts, though a seller can ask for a deposit against it.',
  },
  {
    question: 'What is the difference between a proforma invoice and a commercial invoice?',
    answer: 'A proforma invoice comes before the sale and says what the buyer will pay. A commercial invoice comes when the goods ship and bills for what was sold. The proforma can be revised; the commercial invoice is final and is what customs use to clear the goods.',
  },
  {
    question: 'What is the difference between a proforma invoice and a quote?',
    answer: 'They carry much the same information. A quote is often a simple price offer; a proforma invoice is laid out like the final invoice, with full buyer and seller details, delivery terms and the total due, so the buyer can use it to get approval, financing or an import license.',
  },
  {
    question: 'Is a proforma invoice legally binding?',
    answer: 'Not on its own. It is an offer that becomes part of the agreement when the buyer accepts it, for example by signing, sending a purchase order or paying the deposit. Put a valid-until date and your terms on it so the offer has clear limits.',
  },
  {
    question: 'Does a proforma invoice need an invoice number?',
    answer: 'It should have its own reference, such as PF-1001, kept apart from your invoice numbers so it is never mistaken for a bill or booked by accounts payable. The final invoice can quote the proforma number.',
  },
  {
    question: 'Can I ask for payment on a proforma invoice?',
    answer: 'Yes, it is common to ask for a deposit or full payment in advance against a proforma, especially for new customers, custom orders and exports. Record the payment against the final invoice when you issue it.',
  },
  {
    question: 'How do I make a proforma invoice in Excel or Google Sheets?',
    answer: 'Download the free Excel template on this page. Line amounts, the subtotal, tax, total, deposit and balance calculate themselves. Open it in Google Sheets with File > Import, then send it as a PDF.',
  },
  {
    question: 'How does Spark Inventory handle proforma invoices and quotes?',
    answer: 'In Spark you create a quote for the customer, priced from their price list, with a valid-until date. When the customer accepts it, you convert the quote into a sales order or an invoice, so the lines are not typed twice.',
  },
] as const;
