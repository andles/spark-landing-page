// Vendor scorecard math for the vendor list template page.
// Every value is typed in by the visitor; nothing here is Spark data.
//
// Each vendor gets four scores out of 100:
//   on-time delivery = % of orders that arrived by the promised date
//   quality = % of units received without a defect or return
//   lead time = shortest lead time among the vendors ÷ this vendor's × 100
//   price = lowest unit price among the vendors ÷ this vendor's × 100
// The overall score is the weighted average, using weights that sum to 100.

export interface VendorInput {
  name: string;
  onTimePct: number;
  qualityPct: number;
  leadTimeDays: number;
  unitPrice: number;
}

export interface Weights {
  onTime: number;
  quality: number;
  leadTime: number;
  price: number;
}

export interface VendorScore extends VendorInput {
  leadTimeScore: number;
  priceScore: number;
  total: number;
  rank: number;
}

export const defaultWeights: Weights = { onTime: 35, quality: 30, leadTime: 20, price: 15 };

const pct = (n: number) => Number.isFinite(n) && n >= 0 && n <= 100;
const pos = (n: number) => Number.isFinite(n) && n > 0;
const round1 = (n: number) => Math.round(n * 10) / 10;

export function scoreVendors(vendors: VendorInput[], weights: Weights = defaultWeights): VendorScore[] | null {
  const w = [weights.onTime, weights.quality, weights.leadTime, weights.price];
  if (!w.every((x) => Number.isFinite(x) && x >= 0)) return null;
  const weightSum = w.reduce((a, b) => a + b, 0);
  if (weightSum <= 0 || vendors.length === 0) return null;
  if (!vendors.every((v) => pct(v.onTimePct) && pct(v.qualityPct) && pos(v.leadTimeDays) && pos(v.unitPrice))) return null;
  const bestLead = Math.min(...vendors.map((v) => v.leadTimeDays));
  const bestPrice = Math.min(...vendors.map((v) => v.unitPrice));
  const scored = vendors.map((v) => {
    const leadTimeScore = (bestLead / v.leadTimeDays) * 100;
    const priceScore = (bestPrice / v.unitPrice) * 100;
    const total = (v.onTimePct * weights.onTime + v.qualityPct * weights.quality + leadTimeScore * weights.leadTime + priceScore * weights.price) / weightSum;
    return { ...v, leadTimeScore: round1(leadTimeScore), priceScore: round1(priceScore), total: round1(total), rank: 0 };
  });
  const order = [...scored].sort((a, b) => b.total - a.total);
  return scored.map((s) => ({ ...s, rank: order.findIndex((o) => o.total === s.total) + 1 }));
}

export const vendorFaqs = [
  {
    question: 'What is a vendor list?',
    answer: 'A vendor list (or approved vendor list) is a record of the suppliers a business buys from, with each one\'s contact details, what they supply, payment terms, lead time and minimum order. It tells buyers who to order from and keeps those details in one place.',
  },
  {
    question: 'What should a vendor list template include?',
    answer: 'Vendor name and code, contact person, email and phone, address, what they supply, payment terms, typical lead time, minimum order quantity, and whether they are approved. A notes column for account numbers or ordering quirks helps the next buyer.',
  },
  {
    question: 'What is a vendor scorecard?',
    answer: 'A vendor scorecard rates suppliers on a few measured criteria, usually on-time delivery, quality, lead time and price, and weights them into one score. It shows which suppliers to grow with and which need a conversation, based on numbers rather than memory.',
  },
  {
    question: 'How do you calculate a supplier score?',
    answer: 'Score each criterion out of 100, multiply by its weight, and add them up. On-time delivery and quality are already percentages. For lead time and price, divide the best vendor\'s figure by this vendor\'s, so the best scores 100. With weights of 35, 30, 20 and 15, divide the sum by 100.',
  },
  {
    question: 'What is a good on-time delivery rate for suppliers?',
    answer: 'Many businesses aim for 95% or better. Below 90%, late orders usually start forcing extra safety stock. Measure against the date the supplier promised, not the date you hoped for, so the score is fair.',
  },
  {
    question: 'How often should vendors be evaluated?',
    answer: 'Quarterly for the suppliers you spend the most with, and at least yearly for everyone else. Score on the same criteria and weights each time so changes show up as real trends.',
  },
  {
    question: 'Can Spark Inventory track vendor performance?',
    answer: 'Yes. Spark Inventory keeps each vendor\'s contacts and default lead time, and per-item terms such as minimum order quantity and unit cost. From completed purchase orders over the last 12 months it measures each vendor\'s actual lead time and on-time rate against the promised date.',
  },
];
