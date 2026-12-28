// Totals and copy for the free transfer order template page. Every value is
// typed in by the visitor; nothing here is Spark data.

export interface TransferLine {
  sku: string;
  description: string;
  quantity: number;
  /** Optional. Used only to show the value of stock in transit. */
  unitCost: number;
}

export interface TransferSummary {
  /** Lines with a quantity above zero. */
  lineCount: number;
  units: number;
  /** quantity × unit cost per line, rounded to cents. Same order as the lines. */
  lineValues: number[];
  value: number;
  /** True when both locations are filled in and name the same place. */
  sameLocation: boolean;
}

const amount = (value: number | undefined) => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0);
const cents = (value: number) => Math.round(value * 100) / 100;
const place = (value: string) => value.trim().replace(/\s+/g, ' ').toLowerCase();

/** Blank, negative or non-numeric values count as zero, so a half-filled line never shows NaN. */
export function summarizeTransfer(lines: readonly TransferLine[], from: string, to: string): TransferSummary {
  const lineValues = lines.map((line) => cents(amount(line.quantity) * amount(line.unitCost)));
  return {
    lineCount: lines.filter((line) => amount(line.quantity) > 0).length,
    units: lines.reduce((sum, line) => sum + amount(line.quantity), 0),
    lineValues,
    value: cents(lineValues.reduce((sum, v) => sum + v, 0)),
    sameLocation: place(from) !== '' && place(from) === place(to),
  };
}

/** What a transfer order carries, shown as a checklist on the page. */
export const transferOrderFields = [
  { name: 'Transfer number and date', why: 'One reference for both ends, so the sending and receiving teams talk about the same move.' },
  { name: 'From and to locations', why: 'The warehouse, store or bin the stock leaves and the one it goes to. They must be different places.' },
  { name: 'Ship date and expected arrival', why: 'The receiving location knows when to expect it and can plan space and staff.' },
  { name: 'SKU, description and quantity per line', why: 'Exactly what is moving, counted in the same unit at both ends.' },
  { name: 'Unit cost (optional)', why: 'Shows the value of stock in transit. A transfer moves value between locations; it is not a sale.' },
  { name: 'Requested by and approved by', why: 'Who asked for the move and who signed it off.' },
  { name: 'Released by and received by, with dates', why: 'Signatures at each end. Any difference between shipped and received gets investigated at once.' },
] as const;

/** The steps of a transfer, shown on the page. */
export const transferOrderSteps = [
  { step: 'Request', detail: 'A location asks for stock, or a reorder review spots one location short while another has plenty.' },
  { step: 'Approve and reserve', detail: 'Check the sending location has the units on hand and set them aside so they are not sold.' },
  { step: 'Pick, pack and ship', detail: 'Pick the lines, pack them, and record the shipment. Stock leaves the sending location and is in transit.' },
  { step: 'Receive and count', detail: 'The receiving location counts what arrived against the transfer order and signs for it.' },
  { step: 'Close', detail: 'Stock is added at the receiving location. Shortages or damage are written up, never left as a silent difference.' },
] as const;

export const transferOrderFaqs = [
  {
    question: 'What is a transfer order?',
    answer: 'A transfer order is a document that moves stock from one location to another inside the same business, such as from a warehouse to a store, between two warehouses, or into a 3PL or FBA node. It lists the items and quantities, the sending and receiving locations, and the dates, and both ends sign it.',
  },
  {
    question: 'What is a stock transfer form?',
    answer: 'In inventory, a stock transfer form is the same thing as a transfer order: the paper or digital record of goods moving between your own locations. (In finance, "stock transfer form" can also mean the form used to transfer company shares, which is a different document.)',
  },
  {
    question: 'What is the difference between a transfer order and a purchase order?',
    answer: 'A purchase order buys stock from a supplier and creates a bill. A transfer order moves stock you already own between your locations, so no money changes hands and total inventory stays the same. Only where it sits changes.',
  },
  {
    question: 'Does a transfer order change inventory value?',
    answer: 'Not in total. The units and their cost leave one location and arrive at another. Freight to move them can be added to the cost of the stock at the receiving end, depending on your accounting policy.',
  },
  {
    question: 'What happens if the receiving location gets fewer units than were sent?',
    answer: 'Record what actually arrived, note the difference on the transfer order, and investigate: a miscount, damage, or loss in transit. Do not adjust the numbers to match the paperwork without finding out why.',
  },
  {
    question: 'How do I make a transfer order in Excel or Google Sheets?',
    answer: 'Download the free Excel template on this page. Fill in the locations, dates and lines; units and the value in transit add up by themselves, and there is room for signatures at both ends. Open it in Google Sheets with File > Import.',
  },
  {
    question: 'How does Spark Inventory handle transfer orders?',
    answer: 'In Spark, a transfer order moves items between two of your warehouses. It starts as a draft that reserves nothing; submitting it checks the source has the stock and reserves it, and it then goes through pick, pack and ship. You can set an expected arrival date, and transfer recommendations point at the location that needs stock.',
  },
] as const;
