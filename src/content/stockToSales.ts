// Stock-to-sales math for the stock to sales ratio calculator page. Every
// input is a hypothetical the visitor types in; nothing here is Spark data.
//
// Stock-to-sales ratio = beginning-of-month (BOM) inventory ÷ sales for the month.
// Inventory-to-sales ratio = average inventory ÷ sales for the month,
// where average inventory = (BOM + end-of-month inventory) ÷ 2.
// Planned BOM inventory = target stock-to-sales ratio × planned sales.

export interface StockToSalesInput {
  /** Inventory value at the start of the month. NaN when blank. */
  bomInventory: number;
  /** Optional: inventory value at the end of the month. NaN when blank. */
  eomInventory: number;
  /** Sales for the month, valued the same way as the inventory. NaN when blank. */
  sales: number;
  /** Optional: sales planned for next month. NaN when blank. */
  plannedSales: number;
  /** Optional: the stock-to-sales ratio you want to start next month with. NaN when blank. */
  targetRatio: number;
}

export interface StockToSalesResult {
  stockToSales: number;
  /** Null without an end-of-month figure. */
  inventoryToSales: number | null;
  /** Null without both planned sales and a target ratio. */
  plannedBomInventory: number | null;
}

export type StockToSalesOutcome = { ok: true; result: StockToSalesResult } | { ok: false; reason: 'missing' | 'no-sales' };

const finite = (n: number) => typeof n === 'number' && Number.isFinite(n);
const positive = (n: number) => finite(n) && n > 0;

export function calculateStockToSales(input: StockToSalesInput): StockToSalesOutcome {
  if (!finite(input.bomInventory) || input.bomInventory < 0 || !finite(input.sales)) return { ok: false, reason: 'missing' };
  if (input.sales <= 0) return { ok: false, reason: 'no-sales' };
  const eom = finite(input.eomInventory) && input.eomInventory >= 0 ? input.eomInventory : null;
  return {
    ok: true,
    result: {
      stockToSales: input.bomInventory / input.sales,
      inventoryToSales: eom === null ? null : (input.bomInventory + eom) / 2 / input.sales,
      plannedBomInventory: positive(input.plannedSales) && positive(input.targetRatio) ? input.plannedSales * input.targetRatio : null,
    },
  };
}

export const stockToSalesFaqs = [
  {
    question: 'What is the stock-to-sales ratio?',
    answer: 'The stock-to-sales ratio compares the inventory you start a month with to the sales you make in that month: beginning-of-month inventory ÷ monthly sales. A ratio of 3 means you began the month with three times what you sold. Retail buyers use it to plan how much stock each month needs.',
  },
  {
    question: 'How do you calculate the stock-to-sales ratio?',
    answer: 'Divide the value of inventory at the start of the month by sales for the month, both at retail or both at cost. For example, $60,000 of stock at the start of the month and $20,000 of sales gives a stock-to-sales ratio of 3.0.',
  },
  {
    question: 'What is the inventory-to-sales ratio?',
    answer: 'The inventory-to-sales ratio is average inventory ÷ sales for the same period, usually a month. With $60,000 at the start, $54,000 at the end and $20,000 of sales, average inventory is $57,000 and the ratio is 2.85. The US Census Bureau publishes the same ratio monthly for US businesses as a whole.',
  },
  {
    question: 'Is a high or low stock-to-sales ratio better?',
    answer: 'Neither on its own. A high ratio means more stock for each dollar sold: safer against stockouts, but more cash tied up and more risk of markdowns. A low ratio means lean stock and faster turnover, but more risk of running out. Compare it with the same month last year and with your target.',
  },
  {
    question: 'How is the stock-to-sales ratio related to inventory turnover?',
    answer: 'They look at the same thing from opposite sides. Turnover is sales ÷ average inventory over a year; the stock-to-sales ratio is inventory ÷ sales for a month. A monthly stock-to-sales ratio of 2 is roughly the same as turning your inventory about six times a year.',
  },
  {
    question: 'How do I use a stock-to-sales ratio to plan inventory?',
    answer: 'Multiply next month’s planned sales by the ratio you want to start the month with. Planning $24,000 of sales at a ratio of 3.0 means you want $72,000 of stock on the first of the month. The gap between that and what you will have is what to buy, less anything already on order.',
  },
  {
    question: 'Should I use cost or retail values?',
    answer: 'Either works, as long as inventory and sales use the same one. Retailers often plan at retail so the ratio matches their sales plan. If you mix cost inventory with retail sales, the ratio comes out too low by your markup.',
  },
  {
    question: 'How does Spark Inventory help with stock-to-sales planning?',
    answer: 'Spark values your inventory at cost and reads your sales history to forecast every SKU with Demand ESP. Instead of one ratio for the whole store, it shows days of supply per item and recommends reorders, so stock follows what each item actually sells.',
  },
] as const;
