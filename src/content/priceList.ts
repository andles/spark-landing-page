// Price list math for the price list template page.
// Every value is typed in by the visitor; nothing here is Spark data.
//
// Net price = list price × (1 − customer discount %).
// Break price (at or above the break quantity) = net price × (1 − break %).

export interface PriceLine {
  sku: string;
  description: string;
  unit: string;
  listPrice: number;
}

export interface PricedLine extends PriceLine {
  netPrice: number;
  breakPrice: number;
}

const cents = (n: number) => Math.round(n * 100) / 100;
const pct = (n: number) => Number.isFinite(n) && n >= 0 && n < 100;

/** Lines with no valid list price are dropped. Null when a percent is out of range. */
export function priceList(lines: PriceLine[], discountPct: number, breakPct: number): PricedLine[] | null {
  const d = Number.isFinite(discountPct) ? discountPct : 0;
  const b = Number.isFinite(breakPct) ? breakPct : 0;
  if (!pct(d) || !pct(b)) return null;
  return lines
    .filter((l) => Number.isFinite(l.listPrice) && l.listPrice >= 0)
    .map((l) => {
      const netPrice = cents(l.listPrice * (1 - d / 100));
      return { ...l, netPrice, breakPrice: cents(netPrice * (1 - b / 100)) };
    });
}

const csvCell = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function priceListCsv(rows: PricedLine[], breakQty: number): string {
  const breakHead = Number.isFinite(breakQty) && breakQty > 0 ? `Price at ${breakQty}+` : 'Break price';
  const head = ['SKU', 'Description', 'Unit', 'List price', 'Your price', breakHead];
  return [head, ...rows.map((r) => [r.sku, r.description, r.unit, r.listPrice, r.netPrice, r.breakPrice])].map((l) => l.map(csvCell).join(',')).join('\n');
}

export const priceListFaqs = [
  {
    question: 'What is a price list?',
    answer: 'A price list is the set of prices a business charges for its products, usually with the SKU, description, unit of sale and price, plus the dates it is valid. Wholesalers often keep several: a standard list, and lists for distributors, key accounts or volume buyers.',
  },
  {
    question: 'What should a price list template include?',
    answer: 'Your business name and contact details, who the list is for, the currency, the valid from and valid until dates, and one row per product with SKU, description, unit, list price and any quantity break prices. Add payment terms and minimum order rules at the bottom.',
  },
  {
    question: 'How do I make a wholesale price list?',
    answer: 'Start from your cost, set a wholesale price with the margin you need, then check it against the retail price your buyers will charge. The wholesale price calculator does that math. Put the results in the template, add break prices for larger orders, and date the list.',
  },
  {
    question: 'What is the difference between list price and net price?',
    answer: 'List price is the published price before discounts. Net price is what a particular customer pays after their discount. A distributor list might show a 30% discount off list, so a $10 list item has a $7 net price.',
  },
  {
    question: 'How do quantity breaks work on a price list?',
    answer: 'A quantity break gives a lower unit price once an order reaches a set quantity, for example 5% off at 100 units or more. Show the break quantity in the column heading so buyers can see the threshold at a glance.',
  },
  {
    question: 'How often should a price list be updated?',
    answer: 'Whenever costs change enough to move your margin, and at least once a year. Put a valid-until date on every list so old copies expire, and send customers the new list before it takes effect.',
  },
  {
    question: 'Can Spark Inventory manage customer price lists?',
    answer: 'Yes. Spark Inventory keeps customer price lists with valid-from and valid-until dates, assigns them to a customer or a customer group in priority order, and supports volume price tiers on items. Orders then pick up the price from the customer\'s list.',
  },
];
