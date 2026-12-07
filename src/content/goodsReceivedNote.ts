// Line math and copy for the free goods received note (GRN) template page.
// Every value is typed in by the visitor; nothing here is Spark data.

export interface GrnLine {
  sku: string;
  description: string;
  ordered: number;
  received: number;
  /** Units received but rejected: damaged, wrong item or failed inspection. */
  rejected: number;
}

export interface GrnTotals {
  /** received − rejected per line, never below zero. Same order as the lines. */
  accepted: number[];
  /** received − ordered per line: negative is short, positive is over. */
  variance: number[];
  totalOrdered: number;
  totalReceived: number;
  totalRejected: number;
  totalAccepted: number;
  shortLines: number;
  overLines: number;
}

const units = (value: number | undefined) => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0);
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

/** Blank, negative or non-numeric quantities count as zero, so a half-filled line never shows NaN. */
export function calculateGrn(lines: readonly GrnLine[]): GrnTotals {
  const accepted = lines.map((line) => Math.max(0, units(line.received) - Math.min(units(line.rejected), units(line.received))));
  const variance = lines.map((line) => units(line.received) - units(line.ordered));
  return {
    accepted,
    variance,
    totalOrdered: sum(lines.map((line) => units(line.ordered))),
    totalReceived: sum(lines.map((line) => units(line.received))),
    totalRejected: sum(lines.map((line) => Math.min(units(line.rejected), units(line.received)))),
    totalAccepted: sum(accepted),
    shortLines: variance.filter((v) => v < 0).length,
    overLines: variance.filter((v) => v > 0).length,
  };
}

export const grnSteps = [
  { name: 'Match the delivery to the purchase order', why: 'Check the supplier, the PO number and the delivery note before you open a box.' },
  { name: 'Count every line', why: 'Count what actually arrived, not what the delivery note says. Note the quantity received per SKU.' },
  { name: 'Inspect and reject', why: 'Set aside anything damaged, wrong or failing inspection, and record it as rejected with a reason.' },
  { name: 'Record short and over deliveries', why: 'A short line stays open on the PO; an over-delivery is accepted or sent back, as agreed with the supplier.' },
  { name: 'Sign, put away and pass it to accounts', why: 'The receiver signs the GRN, stock goes to its location, and accounts use the GRN to check the supplier’s invoice.' },
] as const;

export const grnFaqs = [
  {
    question: 'What is a goods received note?',
    answer: 'A goods received note (GRN), also called a receiving report or goods receipt, is the record a buyer makes when a delivery arrives. It lists what was ordered, what was received and what was rejected, and is signed by the person who checked the delivery. It is the proof that the goods actually arrived.',
  },
  {
    question: 'What should be on a goods received note?',
    answer: 'The GRN number and date received, the supplier, the purchase order number, the supplier’s delivery note number, and for each line: SKU, description, quantity ordered, quantity received, quantity rejected and the reason. Add the receiver’s name and signature and where the stock was put away.',
  },
  {
    question: 'What is the difference between a goods received note and a delivery note?',
    answer: 'The supplier writes the delivery note to say what they sent. You write the goods received note to say what actually arrived and what you accepted. When they differ, the GRN is the one accounts should trust when checking the supplier’s invoice.',
  },
  {
    question: 'What is the difference between a GRN and a purchase order?',
    answer: 'The purchase order is what you asked the supplier for, before anything ships. The GRN is what came in. Comparing the two shows short and over deliveries.',
  },
  {
    question: 'What is three-way matching?',
    answer: 'Three-way matching compares the purchase order, the goods received note and the supplier’s invoice before the invoice is paid. You pay for what you ordered and actually received, at the agreed price, and not for goods that never arrived.',
  },
  {
    question: 'What happens when a delivery is short?',
    answer: 'Record what arrived on the GRN and leave the rest open on the purchase order as a backorder, or close it short if the supplier will not send the rest. Tell the supplier, and make sure the invoice is only paid for what was received.',
  },
  {
    question: 'How do I make a goods received note in Excel or Google Sheets?',
    answer: 'Download the free Excel template on this page. It has the supplier and PO details at the top and a line table where accepted quantities and short or over variances calculate themselves. Open it in Google Sheets with File > Import, then print it for signature or save it as a PDF.',
  },
  {
    question: 'How does Spark Inventory record goods received?',
    answer: 'In Spark, you receive purchase orders line by line on the web or by scanning on the mobile app, choosing where each item is put away. Partial deliveries, short shipments and over-receipts are recorded on the line, short units can be marked missing, and Spark creates the delivery receipt and the receiving accounting entry.',
  },
] as const;
