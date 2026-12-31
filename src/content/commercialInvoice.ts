// Commercial invoice math and copy for the free commercial invoice template
// page. Every value is typed in by the visitor; nothing here is Spark data.

import { amount, cents } from './lineMath';

export interface CommercialInvoiceLine {
  quantity: number;
  unitValue: number;
  /** Net weight of one unit, in the unit the visitor picked (kg or lb). */
  unitWeight: number;
}

export interface CommercialInvoiceCharges {
  freight: number;
  insurance: number;
  other: number;
}

export interface CommercialInvoiceTotals {
  /** quantity × unit value per line, rounded to cents. Same order as the lines. */
  lineValues: number[];
  /** quantity × unit weight per line, to two decimals. */
  lineWeights: number[];
  goodsValue: number;
  charges: number;
  /** Goods plus freight, insurance and other charges: the invoice total. */
  invoiceTotal: number;
  totalWeight: number;
  units: number;
}

export function calculateCommercialInvoice(lines: readonly CommercialInvoiceLine[], charges: CommercialInvoiceCharges): CommercialInvoiceTotals {
  const lineValues = lines.map((line) => cents(amount(line.quantity) * amount(line.unitValue)));
  const lineWeights = lines.map((line) => cents(amount(line.quantity) * amount(line.unitWeight)));
  const goodsValue = cents(lineValues.reduce((sum, value) => sum + value, 0));
  const extra = cents(amount(charges.freight) + amount(charges.insurance) + amount(charges.other));
  return {
    lineValues,
    lineWeights,
    goodsValue,
    charges: extra,
    invoiceTotal: cents(goodsValue + extra),
    totalWeight: cents(lineWeights.reduce((sum, value) => sum + value, 0)),
    units: lines.reduce((sum, line) => sum + amount(line.quantity), 0),
  };
}

/**
 * Whether an HS or HTS code has a plausible shape: 6 to 10 digits once dots
 * and spaces are removed. It does not check the code exists in a tariff.
 */
export function hsCodeLooksValid(code: string): boolean {
  const digits = code.replace(/[.\s]/g, '');
  return /^\d{6,10}$/.test(digits);
}

/** The Incoterms 2020 rules, with who pays the main freight and insurance. */
export const incoterms = [
  { code: 'EXW', name: 'Ex Works', seller: 'Makes the goods available at its own premises. The buyer handles everything from there.' },
  { code: 'FCA', name: 'Free Carrier', seller: 'Delivers the goods, cleared for export, to the buyer’s carrier at a named place.' },
  { code: 'FAS', name: 'Free Alongside Ship', seller: 'Delivers the goods alongside the vessel at the port of shipment. Sea and inland waterway only.' },
  { code: 'FOB', name: 'Free On Board', seller: 'Loads the goods on board the vessel at the port of shipment. Sea and inland waterway only.' },
  { code: 'CFR', name: 'Cost and Freight', seller: 'Pays the sea freight to the destination port. Risk passes once the goods are on board.' },
  { code: 'CIF', name: 'Cost, Insurance and Freight', seller: 'Pays the sea freight and minimum insurance to the destination port.' },
  { code: 'CPT', name: 'Carriage Paid To', seller: 'Pays the main carriage to the named destination. Risk passes at the first carrier.' },
  { code: 'CIP', name: 'Carriage and Insurance Paid To', seller: 'Pays the main carriage and insurance to the named destination.' },
  { code: 'DAP', name: 'Delivered at Place', seller: 'Delivers to the named place, ready to unload. The buyer pays import duty and taxes.' },
  { code: 'DPU', name: 'Delivered at Place Unloaded', seller: 'Delivers and unloads at the named place. The buyer pays import duty and taxes.' },
  { code: 'DDP', name: 'Delivered Duty Paid', seller: 'Delivers to the named place and pays import duty and taxes too.' },
] as const;

/** What a commercial invoice carries, shown as a checklist on the page. */
export const commercialInvoiceFields = [
  { name: 'Invoice number and date', why: 'Customs and the buyer match the shipment to this number. It should also appear on the packing list.' },
  { name: 'Exporter (shipper) and importer (consignee)', why: 'Full names, addresses and contacts, plus tax or customs IDs such as an EIN, EORI or importer number where they apply.' },
  { name: 'Country of origin per line', why: 'Where each item was made, not where it shipped from. It decides the duty rate and any trade-agreement preference.' },
  { name: 'HS or HTS code per line', why: 'The tariff classification customs uses to set the duty. The first six digits are shared worldwide.' },
  { name: 'Description, quantity, unit value and line value', why: 'A plain description customs can recognize ("cotton T-shirts, men’s", not "apparel"), with the real price paid.' },
  { name: 'Currency and Incoterms', why: 'The currency of the values and the Incoterm, which says whether freight and insurance are in the price.' },
  { name: 'Freight, insurance and the invoice total', why: 'List them separately so customs can work out the customs value.' },
  { name: 'Packages and weights', why: 'Number of packages and net and gross weight, matching the packing list and the carrier’s paperwork.' },
  { name: 'Reason for export, declaration and signature', why: 'Sale, sample, repair or gift, then a signed statement that the information is true and correct.' },
] as const;

export const commercialInvoiceFaqs = [
  {
    question: 'What is a commercial invoice?',
    answer: 'A commercial invoice is the document an exporter sends with an international shipment that describes the goods, their value, origin and tariff codes, and the terms of sale. Customs use it to assess duty and taxes and to clear the goods. It also serves as the bill to the buyer.',
  },
  {
    question: 'Who prepares the commercial invoice?',
    answer: 'The exporter, or seller, prepares and signs it. A freight forwarder or customs broker may fill it in on the exporter’s behalf, but the exporter is responsible for the information on it.',
  },
  {
    question: 'Do I need a commercial invoice for samples or free goods?',
    answer: 'Usually yes. Customs still need a value, so show a fair market value and mark the goods "no commercial value, for customs purposes only" or as samples. Check your carrier’s rules, as some ask for a pro forma invoice instead for shipments with no sale.',
  },
  {
    question: 'What is an HS code and where do I find it?',
    answer: 'An HS (Harmonized System) code is a tariff number that classifies goods for customs. The first six digits are the same in every country, and countries add more digits: the US uses 10-digit HTS codes. Look codes up in the US International Trade Commission’s HTS search or your destination country’s tariff, or ask your customs broker.',
  },
  {
    question: 'What is the difference between a commercial invoice and a packing list?',
    answer: 'The commercial invoice states what the goods are worth and where they come from, for customs and payment. The packing list states how the goods are packed: which items are in which carton, with dimensions and weights. Most international shipments need both, with matching numbers.',
  },
  {
    question: 'How many copies of a commercial invoice do I need?',
    answer: 'Carriers commonly ask for three signed copies, one attached to the outside of the package in a document pouch, though many now accept an electronic copy. Check with your carrier for the shipment.',
  },
  {
    question: 'Which Incoterm should I put on the invoice?',
    answer: 'Use the Incoterm agreed in the sale. It tells customs and the buyer whether the price includes freight and insurance: under EXW or FOB they are extra, under CIF or CIP the seller pays them. The table on this page lists all eleven Incoterms 2020 rules.',
  },
  {
    question: 'How do I make a commercial invoice in Excel?',
    answer: 'Download the free Excel commercial invoice template on this page. Fill in the exporter, importer and shipment details, then one line per product with its HS code, origin, quantity, value and weight. Line values, the invoice total and total weight calculate themselves. Or use the builder above and save it as a PDF.',
  },
] as const;
