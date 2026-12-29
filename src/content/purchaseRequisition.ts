// Line math and copy for the free purchase requisition template page.
// Every value is typed in by the visitor; nothing here is Spark data.

export interface RequisitionLine {
  quantity: number;
  /** Estimated cost per unit. */
  unitCost: number;
}

const amount = (value: number) => (Number.isFinite(value) && value > 0 ? value : 0);
const cents = (value: number) => Math.round(value * 100) / 100;

/** Blank or negative values count as zero, so a half-filled line never shows NaN. */
export function calculateRequisition(lines: readonly RequisitionLine[], taxAndShipping = 0) {
  const lineTotals = lines.map((line) => cents(amount(line.quantity) * amount(line.unitCost)));
  const subtotal = cents(lineTotals.reduce((sum, value) => sum + value, 0));
  return { lineTotals, subtotal, total: cents(subtotal + amount(taxAndShipping)) };
}

export const requisitionSteps = [
  { name: 'Say what is needed and why', why: 'List each item, the quantity and the date it is needed by, with a one-line reason the approver can check.' },
  { name: 'Estimate the cost', why: 'Use the last price paid or a supplier quote, so the approver sees the real total and the budget it comes from.' },
  { name: 'Get it approved', why: 'The approver signs or rejects it. Many businesses set a limit above which a second approval is needed.' },
  { name: 'Turn it into a purchase order', why: 'Purchasing picks the supplier, confirms price and terms, and issues a purchase order that quotes the requisition number.' },
  { name: 'Close it when the goods arrive', why: 'Match what was received to the order, and mark the requisition fulfilled.' },
] as const;

export const requisitionFaqs = [
  {
    question: 'What is a purchase requisition?',
    answer: 'A purchase requisition is an internal request to buy something. An employee or department fills it in with what they need, how many, when and roughly what it costs, and a manager approves it before purchasing places an order with a supplier.',
  },
  {
    question: 'What is the difference between a purchase requisition and a purchase order?',
    answer: 'A requisition is internal: it asks for approval to buy. A purchase order is external: it is sent to the supplier and commits the business to the purchase at an agreed price. An approved requisition usually becomes a purchase order.',
  },
  {
    question: 'What should be on a purchase requisition form?',
    answer: 'A requisition number and date, who is asking and for which department, the date needed, a suggested supplier if there is one, and for each line: item, description, quantity, estimated unit cost and line total. Add the reason for the purchase, the budget or cost center, and the approver\'s name, signature and date.',
  },
  {
    question: 'Who approves a purchase requisition?',
    answer: 'Usually the requester\'s manager or the budget owner. Many businesses add a spending limit: anything above it also needs a finance or owner sign-off.',
  },
  {
    question: 'Is a purchase requisition legally binding?',
    answer: 'No. It is an internal document. The purchase order, once the supplier accepts it, is the one that commits you.',
  },
  {
    question: 'Do small businesses need purchase requisitions?',
    answer: 'Not for every purchase. They help once more than one person can spend money: they show who asked for what, stop duplicate orders, and give the owner a chance to say no before the supplier is involved.',
  },
  {
    question: 'How do I make a purchase requisition in Excel or Google Sheets?',
    answer: 'Download the free Excel template on this page. Line totals and the total calculate themselves. Open it in Google Sheets with File > Import, or fill in the form on this page and print it or save it as a PDF.',
  },
  {
    question: 'Does Spark Inventory have purchase approvals?',
    answer: 'Yes. In Spark, a purchase order can wait for approval before it is issued, and only users with the approval permission can approve it. You can also add a rule that holds new purchase orders for approval, and Spark records who approved each order.',
  },
] as const;
