// Line sheet and wholesale order math for the free line sheet template page.
// Every value is typed in by the visitor; nothing here is Spark data.

import { amount, cents } from './lineMath';

export interface LineSheetItem {
  wholesale: number;
  /** Suggested retail price (MSRP). */
  retail: number;
  /** Units per case or minimum per style; 0 or blank means any quantity. */
  casePack: number;
  /** Units the buyer orders. */
  orderQty: number;
}

export interface LineSheetRow {
  /** The retailer's margin at MSRP, in percent; null without both prices. */
  retailMarginPct: number | null;
  /** MSRP divided by wholesale; null without both prices. */
  markupMultiple: number | null;
  /** MSRP is at least twice wholesale (keystone pricing). */
  keystone: boolean;
  /** The ordered quantity is a whole number of cases (always true without a case pack or an order). */
  fullCases: boolean;
  lineTotal: number;
}

export interface LineSheetOrder {
  rows: LineSheetRow[];
  units: number;
  orderTotal: number;
  /** How far the order is below the minimum; 0 when it meets it or there is none. */
  shortOfMinimum: number;
  /** Rows whose quantity is not a whole number of cases. */
  brokenCases: number;
}

/**
 * Works out each style's retailer margin and the buyer's order against case
 * packs and the opening order minimum.
 */
export function summarizeLineSheet(items: readonly LineSheetItem[], minimumOrder: number): LineSheetOrder {
  const rows = items.map((item): LineSheetRow => {
    const wholesale = amount(item.wholesale);
    const retail = amount(item.retail);
    const priced = wholesale > 0 && retail > 0;
    const qty = amount(item.orderQty);
    const pack = Math.floor(amount(item.casePack));
    return {
      retailMarginPct: priced ? Math.round(((retail - wholesale) / retail) * 1000) / 10 : null,
      markupMultiple: priced ? Math.round((retail / wholesale) * 100) / 100 : null,
      keystone: priced && retail >= wholesale * 2,
      fullCases: qty === 0 || pack <= 1 || qty % pack === 0,
      lineTotal: cents(qty * wholesale),
    };
  });
  const orderTotal = cents(rows.reduce((sum, row) => sum + row.lineTotal, 0));
  const minimum = amount(minimumOrder);
  return {
    rows,
    units: items.reduce((sum, item) => sum + amount(item.orderQty), 0),
    orderTotal,
    shortOfMinimum: orderTotal > 0 && minimum > orderTotal ? cents(minimum - orderTotal) : 0,
    brokenCases: rows.filter((row) => !row.fullCases).length,
  };
}

/** What a line sheet carries, shown as a checklist on the page. */
export const lineSheetFields = [
  { name: 'Brand, contact and season or collection', why: 'Who the buyer orders from, and which drop the sheet covers.' },
  { name: 'A photo, name and SKU per style', why: 'Buyers order by picture and code. Keep SKUs the same as on your invoices.' },
  { name: 'Variants: color, size or scent', why: 'One row per orderable variant, so the order needs no follow-up questions.' },
  { name: 'Wholesale price and MSRP', why: 'What the retailer pays and what they should sell at. Most retailers expect at least keystone, twice wholesale.' },
  { name: 'Case pack or minimum per style', why: 'Units per case, so orders arrive in quantities you can ship.' },
  { name: 'Opening and reorder minimums', why: 'The smallest first order you accept, often $150 to $500, and any lower reorder minimum.' },
  { name: 'Ship window and order deadline', why: 'When goods ship and when you need the order to make that window.' },
  { name: 'Terms', why: 'Payment terms, shipping charges, returns and how to place the order.' },
] as const;

export const lineSheetFaqs = [
  {
    question: 'What is a line sheet?',
    answer: 'A line sheet is a document wholesalers and brands send to retail buyers that lists the products available to order: a photo, name, SKU and variants for each style, the wholesale price and suggested retail price, case packs and minimums, plus the ship window and terms. Buyers use it to choose what to stock and write the order.',
  },
  {
    question: 'What is the difference between a line sheet and a catalog?',
    answer: 'A catalog sells the brand, with lifestyle photos and stories. A line sheet is the working order document: compact, one row per style, with the wholesale price, MSRP, minimums and terms a buyer needs to place an order. Many brands send both.',
  },
  {
    question: 'What is a wholesale order form?',
    answer: 'A wholesale order form is the sheet a retail buyer fills in to order from you: their store details, each style and quantity, and the order total. Adding an order quantity column to your line sheet turns it into one, which is what the template on this page does.',
  },
  {
    question: 'What is keystone pricing?',
    answer: 'Keystone means the retail price is twice the wholesale price, a 50% margin for the retailer. Many independent shops expect keystone or better. The calculator on this page shows each style’s retail margin and flags styles below keystone.',
  },
  {
    question: 'What is a case pack?',
    answer: 'A case pack is the number of units sold together in one case, such as 6 or 12. Buyers order in multiples of it. The order check on this page flags any quantity that is not a whole number of cases.',
  },
  {
    question: 'What minimum order should I set for wholesale?',
    answer: 'Many small brands set an opening order minimum of $150 to $500 and a lower reorder minimum. Set it high enough to cover picking, packing and invoicing a new account, and low enough for a new store to try you. The order check shows how far an order is from the minimum.',
  },
  {
    question: 'How do I make a line sheet in Excel or Google Sheets?',
    answer: 'Download the free Excel line sheet on this page. Add a photo in the first column, fill in each style, and the retail margin, keystone check, order total and minimum check calculate themselves. Open it in Google Sheets with File > Import, or fill in the form above and print it as a PDF.',
  },
  {
    question: 'How does Spark Inventory help wholesale brands take orders?',
    answer: 'Spark has a B2B store where each customer signs in and sees their own prices and orders, with your logo and colors, a minimum order amount and an option to hide prices. Customer price lists set what each customer or customer group pays, with start and end dates.',
  },
] as const;
