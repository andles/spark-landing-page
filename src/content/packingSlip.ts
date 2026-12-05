// Line math for the free packing slip template page. Every value is typed in
// by the visitor; nothing here is Spark data.

export interface PackingSlipLine {
  sku: string;
  description: string;
  ordered: number;
  shipped: number;
}

export interface PackingSlipTotals {
  /** Units still owed per line: ordered − shipped, never below zero. Same order as the lines. */
  backordered: number[];
  totalOrdered: number;
  totalShipped: number;
  totalBackordered: number;
  /** True when any line ships less than was ordered. */
  partial: boolean;
}

const units = (value: number | undefined) => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0);

/** Blank, negative or non-numeric quantities count as zero, so a half-filled line never shows NaN. */
export function calculatePackingSlip(lines: readonly PackingSlipLine[]): PackingSlipTotals {
  const backordered = lines.map((line) => Math.max(0, units(line.ordered) - units(line.shipped)));
  const totalBackordered = backordered.reduce((sum, value) => sum + value, 0);
  return {
    backordered,
    totalOrdered: lines.reduce((sum, line) => sum + units(line.ordered), 0),
    totalShipped: lines.reduce((sum, line) => sum + units(line.shipped), 0),
    totalBackordered,
    partial: totalBackordered > 0,
  };
}

/** What a packing slip carries, shown as a checklist on the page. */
export const packingSlipFields = [
  { name: 'Your business name and return address', why: 'Who sent it, and where a return or a question should go.' },
  { name: 'Order number and order date', why: 'The number the customer quotes when they call, and the one your team looks up.' },
  { name: 'Ship date and shipping method', why: 'When it left and how, with the tracking number if you have one.' },
  { name: 'Ship-to address', why: 'Who receives it. Add the bill-to address too when it is different.' },
  { name: 'SKU and description for each item', why: 'So the person unpacking can match each item to the list.' },
  { name: 'Quantity ordered and quantity shipped', why: 'The receiver checks the box against the shipped column, so it must be exact.' },
  { name: 'Backordered quantity', why: 'Anything still owed, so a partial shipment is not mistaken for a short one.' },
  { name: 'Box count', why: '"Box 1 of 3" tells the receiver to wait for the rest before raising a problem.' },
  { name: 'Notes and return instructions', why: 'Gift messages, handling notes, or how to start a return.' },
] as const;

export const packingSlipFaqs = [
  {
    question: 'What is a packing slip?',
    answer: 'A packing slip, also called a packing list or delivery note, is the document inside or on a shipment that lists what is in the box: each item, the quantity ordered and the quantity shipped. The person who receives it uses it to check the delivery, and your team uses it to pack the order correctly.',
  },
  {
    question: 'What should be on a packing slip?',
    answer: 'Your business name and return address, the order number and date, the ship date and shipping method, the ship-to address, and for each item: the SKU, a description, the quantity ordered and the quantity shipped. Add any backordered quantity, a box count for multi-box shipments, and return instructions.',
  },
  {
    question: 'What is the difference between a packing slip and an invoice?',
    answer: 'A packing slip lists what is in the box so it can be checked. An invoice asks for payment and lists prices, tax and the amount due. Packing slips usually leave prices off, which matters for gifts and for drop-shipped orders the end customer did not pay you for directly.',
  },
  {
    question: 'Should a packing slip include prices?',
    answer: 'Usually not. Most businesses leave prices off the packing slip and put them on the invoice instead. Leave them off for gifts and drop-shipped orders in particular. Some B2B customers ask for prices on the slip to match it against their purchase order, so follow what the customer asks for.',
  },
  {
    question: 'Is a packing slip the same as a packing list?',
    answer: 'In everyday use, yes. In international shipping, a packing list often means a more detailed export document with weights, dimensions and package marks that customs and freight forwarders use. For a domestic parcel to a customer, a packing slip is all you need.',
  },
  {
    question: 'What is the difference between a packing slip and a shipping label?',
    answer: 'The shipping label goes on the outside of the box and tells the carrier where to deliver it. The packing slip goes inside, or in a pouch on the outside, and tells the receiver what should be in the box.',
  },
  {
    question: 'How do you show a partial shipment on a packing slip?',
    answer: 'List the quantity ordered and the quantity shipped side by side, and show the difference as backordered. The template on this page works it out for each line, so the customer can see what is still to come.',
  },
  {
    question: 'How do I make a packing slip in Excel or Google Sheets?',
    answer: 'Download the free Excel template on this page. It has your business and ship-to blocks at the top, a line table with ordered, shipped and backordered columns, and totals that calculate themselves. Open it in Google Sheets with File > Import, then print it or save it as a PDF.',
  },
  {
    question: 'How does Spark Inventory create packing slips?',
    answer: 'In Spark, orders are picked and packed into packages on a ship list, on the web or by scanning on the mobile app. Spark prints a packing slip for each package with the ship-to and bill-to addresses, the shipping warehouse, and each item’s SKU, name and units. You can adjust the layout in Spark’s report templates.',
  },
] as const;
