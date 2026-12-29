// Credit math and copy for the free RMA form page. Every value is typed in by
// the visitor; nothing here is Spark data.

export type ReturnReasonId = 'damaged' | 'defective' | 'wrong-item' | 'not-as-described' | 'no-longer-needed' | 'ordered-by-mistake';

export interface ReturnReason {
  id: ReturnReasonId;
  label: string;
  /** Seller fault: the item arrived damaged, broken or wrong. No restocking fee. */
  sellerFault: boolean;
  /** What usually happens to the unit once it is back and inspected. */
  disposition: string;
}

/** Reason codes, shown in the line select and in the reason table on the page. */
export const returnReasons: readonly ReturnReason[] = [
  { id: 'damaged', label: 'Damaged in transit', sellerFault: true, disposition: 'Inspect, scrap or file a carrier claim; rarely back to stock' },
  { id: 'defective', label: 'Defective', sellerFault: true, disposition: 'Scrap or send back to the supplier for credit' },
  { id: 'wrong-item', label: 'Wrong item sent', sellerFault: true, disposition: 'Usually sellable: inspect and put back to stock' },
  { id: 'not-as-described', label: 'Not as described', sellerFault: true, disposition: 'Inspect; sellable if unopened, and fix the listing' },
  { id: 'no-longer-needed', label: 'No longer needed', sellerFault: false, disposition: 'Back to stock if unopened and in date' },
  { id: 'ordered-by-mistake', label: 'Ordered by mistake', sellerFault: false, disposition: 'Back to stock if unopened and in date' },
];

export interface RmaLine {
  quantity: number;
  unitPrice: number;
  reason: ReturnReasonId;
}

export interface RmaSummary {
  lineCount: number;
  units: number;
  /** quantity × unit price per line, rounded to cents. Same order as the lines. */
  lineValues: number[];
  /** Value of everything coming back. */
  returnValue: number;
  /** Value of the lines returned for a buyer reason, the only ones a restocking fee applies to. */
  feeableValue: number;
  restockingFee: number;
  /** returnValue less the restocking fee: the refund or credit to issue once the goods pass inspection. */
  creditDue: number;
}

const amount = (value: number) => (Number.isFinite(value) && value > 0 ? value : 0);
const cents = (value: number) => Math.round(value * 100) / 100;
const reasonById = new Map(returnReasons.map((reason) => [reason.id, reason]));

/**
 * Totals an RMA. A restocking fee only applies to lines returned for a buyer
 * reason (no longer needed, ordered by mistake), never to damaged, defective or
 * wrong items. A blank or negative fee means none; anything above 100 is capped.
 */
export function summarizeRma(lines: readonly RmaLine[], restockingFeePct: number): RmaSummary {
  const lineValues = lines.map((line) => cents(amount(line.quantity) * amount(line.unitPrice)));
  const returnValue = cents(lineValues.reduce((sum, value) => sum + value, 0));
  const feeableValue = cents(lines.reduce((sum, line, index) => (reasonById.get(line.reason)?.sellerFault === false ? sum + lineValues[index] : sum), 0));
  const feePct = Math.min(amount(restockingFeePct), 100);
  const restockingFee = cents(feeableValue * (feePct / 100));
  return {
    lineCount: lines.filter((line) => amount(line.quantity) > 0).length,
    units: lines.reduce((sum, line) => sum + amount(line.quantity), 0),
    lineValues,
    returnValue,
    feeableValue,
    restockingFee,
    creditDue: cents(returnValue - restockingFee),
  };
}

/** The steps of a return, shown on the page. */
export const rmaSteps = [
  { title: 'Customer asks to return', body: 'They give the order number, the items, how many and why. The form on this page captures exactly that.' },
  { title: 'You approve and issue the RMA number', body: 'Check the order, the return window and that they are not returning more than shipped. Send the form back with the RMA number and where to ship.' },
  { title: 'Goods arrive and get inspected', body: 'Match the box to the RMA number. Sellable units go back on the shelf; damaged units go to scrap or back to the supplier.' },
  { title: 'Refund, replace or credit', body: 'Issue the refund, ship the replacement or raise a credit memo against the original invoice, for what actually came back.' },
] as const;

export const rmaFormFaqs = [
  {
    question: 'What is an RMA form?',
    answer: 'An RMA (return merchandise authorization) form is the document a customer fills in, or a seller issues, to approve a return before the goods are sent back. It lists the original order, the items and quantities coming back, the reason and whether the customer wants a refund, replacement or credit, and gives the return an RMA number.',
  },
  {
    question: 'What does RMA stand for?',
    answer: 'Return merchandise authorization, sometimes return material authorization or return authorization (RA). It means the seller has agreed to take the goods back and given the return a number to track it.',
  },
  {
    question: 'Why use an RMA number?',
    answer: 'The number ties the box that arrives at your dock to an approved return and the original order. Without it, receiving has to guess who sent the goods and why, and refunds wait. Ask customers to write it on the outside of the package.',
  },
  {
    question: 'What should an RMA form include?',
    answer: 'The RMA number and date, the original order or invoice number, the customer and contact details, each item with SKU, quantity and reason, the resolution requested (refund, replacement, credit or repair), the address to ship to and any restocking fee or return window terms.',
  },
  {
    question: 'Can I charge a restocking fee?',
    answer: 'Many B2B sellers charge 10% to 25% on returns made for the buyer’s own reasons, such as no longer needed or ordered by mistake. Do not charge it when the item was damaged, defective or wrong; the calculator on this page applies the fee only to those buyer-reason lines. State the fee in your terms before the sale.',
  },
  {
    question: 'What is the difference between an RMA and a credit memo?',
    answer: 'The RMA approves the return and tracks the goods coming back. The credit memo comes after, once the goods are received and inspected, and reduces what the customer owes on the original invoice. One return usually has one RMA and one credit memo.',
  },
  {
    question: 'How do I make an RMA form in Excel or Google Sheets?',
    answer: 'Download the free Excel RMA form on this page. Line values, the restocking fee and the credit due calculate themselves, with a reason list on each line. Open it in Google Sheets with File > Import, or fill in the form above and print it as a PDF.',
  },
  {
    question: 'How does Spark Inventory handle returns?',
    answer: 'In Spark you open a customer return against a shipped sales order, up to the units that shipped, and choose refund, replacement or store credit. The return waits for approval, then receiving puts sellable units back into stock and damaged units into scrap, and a credit note priced as the lines were sold syncs to your accounting.',
  },
] as const;
