// Wholesale pricing math for the public wholesale price calculator. Every input
// is a hypothetical the visitor types in; nothing here is a measured Spark result.

export type WholesaleMode = 'cost' | 'retail';

export interface WholesaleInput {
  mode: WholesaleMode;
  /** Your unit cost: what one unit costs you to make or buy. */
  unitCost: number;
  /** Mode 'cost': the gross margin you want on the wholesale price, in percent. */
  yourMarginPct: number;
  /** Mode 'retail': the retail price (MSRP) the product should sell at. */
  retailPrice: number;
  /** The margin the retailer keeps on the retail price, in percent (50 = keystone). */
  retailerMarginPct: number;
}

export interface WholesaleResult {
  wholesalePrice: number;
  retailPrice: number;
  unitCost: number;
  yourProfit: number;
  yourMarginPct: number;
  yourMarkupPct: number;
  retailerProfit: number;
  retailerMarkupPct: number;
}

const round = (value: number) => Math.round(value * 100) / 100;
const isPct = (value: number) => Number.isFinite(value) && value >= 0 && value < 100;

/** Wholesale price = cost ÷ (1 − your margin); retail price = wholesale ÷ (1 − retailer margin). */
export function calculateWholesale(input: WholesaleInput): WholesaleResult | null {
  const { mode, unitCost, yourMarginPct, retailPrice, retailerMarginPct } = input;
  if (!Number.isFinite(unitCost) || unitCost < 0 || !isPct(retailerMarginPct)) return null;

  let wholesale: number;
  let retail: number;
  if (mode === 'cost') {
    if (unitCost <= 0 || !isPct(yourMarginPct)) return null;
    wholesale = unitCost / (1 - yourMarginPct / 100);
    retail = wholesale / (1 - retailerMarginPct / 100);
  } else {
    if (!Number.isFinite(retailPrice) || retailPrice <= 0) return null;
    retail = retailPrice;
    wholesale = retail * (1 - retailerMarginPct / 100);
  }

  const yourProfit = wholesale - unitCost;
  return {
    wholesalePrice: round(wholesale),
    retailPrice: round(retail),
    unitCost,
    yourProfit: round(yourProfit),
    yourMarginPct: wholesale > 0 ? (yourProfit / wholesale) * 100 : 0,
    yourMarkupPct: unitCost > 0 ? (yourProfit / unitCost) * 100 : 0,
    retailerProfit: round(retail - wholesale),
    retailerMarkupPct: wholesale > 0 ? ((retail - wholesale) / wholesale) * 100 : 0,
  };
}

export const wholesalePriceFaqs = [
  {
    question: 'How do you calculate a wholesale price?',
    answer: 'Wholesale price = unit cost ÷ (1 − your target margin). With a $10 cost and a 40% margin, the wholesale price is $10 ÷ 0.60 = $16.67. If you think in markup instead, wholesale price = cost × (1 + markup).',
  },
  {
    question: 'How do you get the wholesale price from the retail price?',
    answer: 'Wholesale price = retail price × (1 − the retailer\'s margin). A $40 retail price with a 50% retailer margin gives a $20 wholesale price. Then check that $20 still leaves your own margin over cost.',
  },
  {
    question: 'What is keystone pricing?',
    answer: 'Keystone pricing means the retailer doubles the wholesale price: a 100% markup, which is a 50% margin on the retail price. It is a common starting point, but many categories run below or above it.',
  },
  {
    question: 'What is a typical wholesale margin?',
    answer: 'It varies by category and by how much the brand spends to make and sell the product. Many product brands aim for roughly 40% to 60% gross margin on their wholesale price, and retailers commonly expect 40% to 50% of the retail price. Use your own cost and your buyers\' terms rather than a rule of thumb.',
  },
  {
    question: 'Is wholesale price the same as cost price?',
    answer: 'No. Your cost price is what a unit costs you. The wholesale price is what you charge a retailer or distributor, which is cost plus your margin. The retailer\'s cost price is your wholesale price.',
  },
  {
    question: 'Should landed cost be used as the unit cost?',
    answer: 'Yes. Include freight, duty and other costs to get the goods to your warehouse, or your margin will look better than it is. The landed cost calculator works that out per unit.',
  },
  {
    question: 'How do volume discounts change the wholesale price?',
    answer: 'A volume tier lowers the price per unit for larger orders, which lowers your margin on those units. Price each tier from cost with this calculator so every tier still covers your target margin.',
  },
  {
    question: 'Can Spark Inventory hold different wholesale prices per customer?',
    answer: 'Yes. In Spark you can build customer price lists, assign them to wholesale customers, and set volume pricing per item. Customers who order through your Spark B2B store see the prices on their own list.',
  },
] as const;
