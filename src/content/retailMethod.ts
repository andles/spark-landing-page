// Retail inventory method math for the retail inventory method calculator page.
// Every input is a hypothetical the visitor types in; nothing here is Spark data.
//
// Cost-to-retail ratio = goods available at cost ÷ goods available at retail.
// Ending inventory at retail = goods available at retail − net sales − markdowns.
// Ending inventory at cost = ending inventory at retail × cost-to-retail ratio.
// COGS = goods available at cost − ending inventory at cost.
//
// Two ratios are shown. The cost (average) method takes markdowns out of
// retail before the ratio. The conventional (lower of cost or market) method
// leaves markdowns out of the ratio, so the ratio is lower and so is the value.

export interface RetailMethodInput {
  beginCost: number;
  beginRetail: number;
  purchasesCost: number;
  purchasesRetail: number;
  netSales: number;
  /** Optional; NaN or blank is treated as 0. */
  markdowns: number;
}

export interface RetailMethodResult {
  availableCost: number;
  availableRetail: number;
  endingRetail: number;
  /** Cost (average) method. */
  costRatio: number;
  endingCost: number;
  cogs: number;
  /** Conventional (lower of cost or market) method. */
  conventionalRatio: number;
  conventionalEndingCost: number;
  conventionalCogs: number;
}

const ok = (n: number) => Number.isFinite(n) && n >= 0;
const round2 = (n: number) => Math.round(n * 100) / 100;

export function calculateRetailMethod(input: RetailMethodInput): RetailMethodResult | null {
  const markdowns = Number.isFinite(input.markdowns) ? input.markdowns : 0;
  const { beginCost, beginRetail, purchasesCost, purchasesRetail, netSales } = input;
  if (![beginCost, beginRetail, purchasesCost, purchasesRetail, netSales, markdowns].every(ok)) return null;
  const availableCost = beginCost + purchasesCost;
  const availableRetail = beginRetail + purchasesRetail;
  const endingRetail = availableRetail - netSales - markdowns;
  if (availableRetail <= 0 || endingRetail < 0) return null;
  const netRetail = availableRetail - markdowns;
  if (netRetail <= 0) return null;
  const costRatio = availableCost / netRetail;
  const conventionalRatio = availableCost / availableRetail;
  const endingCost = round2(endingRetail * costRatio);
  const conventionalEndingCost = round2(endingRetail * conventionalRatio);
  return {
    availableCost,
    availableRetail,
    endingRetail,
    costRatio,
    endingCost,
    cogs: round2(availableCost - endingCost),
    conventionalRatio,
    conventionalEndingCost,
    conventionalCogs: round2(availableCost - conventionalEndingCost),
  };
}

export const retailMethodFaqs = [
  {
    question: 'What is the retail inventory method?',
    answer: 'The retail inventory method estimates the cost of ending inventory without counting it at cost. You track goods available for sale at both cost and retail price, subtract sales to get ending inventory at retail, then multiply by the cost-to-retail ratio to convert it back to cost.',
  },
  {
    question: 'What is the retail inventory method formula?',
    answer: 'Cost-to-retail ratio = (beginning inventory at cost + purchases at cost) ÷ (beginning inventory at retail + purchases at retail). Ending inventory at retail = goods available at retail − sales. Ending inventory at cost = ending inventory at retail × the ratio.',
  },
  {
    question: 'How do markdowns affect the retail method?',
    answer: 'Markdowns lower ending inventory at retail. Under the cost (average) method they also come out of the retail base before the ratio is worked out. Under the conventional method they are left out of the ratio, which gives a lower ratio and a more conservative value that approximates lower of cost or market.',
  },
  {
    question: 'When can a business use the retail inventory method?',
    answer: 'It suits retailers with many items and a consistent markup, such as department, grocery and apparel stores. It is an estimate, so a physical count is still needed at least once a year, and the method works poorly when markups vary a lot between items.',
  },
  {
    question: 'Is the retail inventory method allowed for taxes?',
    answer: 'In the US the IRS allows the retail method for inventory valuation when it is applied consistently, and GAAP accepts it as an estimate. Ask your accountant which variant fits your business before you change methods.',
  },
  {
    question: 'What are the limits of the retail method?',
    answer: 'It assumes the mix of items on hand has the same markup as everything you bought. If high-margin items sell faster than low-margin ones, the estimate drifts. Theft, damage and unrecorded markdowns also make it overstate stock until a count corrects it.',
  },
  {
    question: 'Can Spark Inventory value inventory without the retail method?',
    answer: 'Yes. Spark Inventory values stock on hand from the actual cost of what you received, using FIFO or average cost, with a value for each warehouse. That gives the cost of ending inventory directly, so the retail method becomes a check rather than the only number.',
  },
];
