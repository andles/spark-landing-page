// Figures for the stockout research page. Every number comes from the Spark
// benchmark program, run FRNLT-hidden-v1 (spark-monorepo
// benchmarks/demandiq/results/FRNLT-hidden-v1/summary.json, protocol
// docs/28-freshretailnet-lt-and-iowa-remeasure.md Part A, pre-registered
// 2026-11-21 before the run). Change a figure only by re-running that
// analysis, and keep the dataset label next to every figure the page shows.

export const STUDY_PATH = '/research/stockouts-hidden-demand';
export const STUDY_PUBLISHED = '2026-11-30';

export const dataset = {
  name: 'FreshRetailNet-LT',
  publisher: 'Dingdong-Inc',
  licence: 'CC BY 4.0',
  licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
  url: 'https://huggingface.co/datasets/Dingdong-Inc/FreshRetailNet-LT',
  revision: 'dcf72462',
  storeProductDays: 7_869_549,
  series: 22_939,
  stores: 1_057,
  firstDay: '2023-06-05',
  lastDay: '2025-07-13',
  monthlyBlocks: 239_924,
} as const;

export const headline = {
  hiddenDemandLow: 21.8, // E3, hour-of-day profile
  hiddenDemandHigh: 24.7, // E2, in-stock hours
  tradingHoursOut: 22.2,
  daysWithStockout: 48.2,
  monthsWithStockout: 99.5,
  stockoutHoursOnSellingDays: 79.1,
  stockoutDaysThatLookInStock: 90.1,
  productsOutOver20Pct: 53.9,
} as const;

/** Share of trading hours out of stock, by hour of day (6 = 06:00 to 06:59). */
export const stockoutByHour: readonly [number, number][] = [
  [6, 8.1], [7, 6.8], [8, 7.5], [9, 9.0], [10, 11.3], [11, 14.2], [12, 16.7], [13, 18.4],
  [14, 19.7], [15, 21.7], [16, 26.3], [17, 32.4], [18, 36.9], [19, 39.7], [20, 42.1], [21, 44.1],
];

/** Demand hidden by stockouts (hour-of-day estimate), by the month a 30-day window starts in. */
export const hiddenByMonth: readonly [string, number][] = [
  ['2023-06', 31.7], ['2023-07', 31.9], ['2023-08', 31.0], ['2023-09', 29.7], ['2023-10', 20.8], ['2023-11', 15.7],
  ['2023-12', 14.5], ['2024-01', 20.0], ['2024-02', 20.8], ['2024-03', 16.9], ['2024-04', 18.0], ['2024-05', 22.9],
  ['2024-06', 26.3], ['2024-07', 26.8], ['2024-08', 18.0], ['2024-09', 15.6], ['2024-10', 14.6], ['2024-11', 16.1],
  ['2024-12', 15.7], ['2025-01', 20.2], ['2025-02', 15.5], ['2025-03', 15.4], ['2025-04', 18.3], ['2025-05', 22.8],
  ['2025-06', 20.5],
];

/**
 * Controlled test: 20,989 fully in-stock 30-day windows with about 20% of demand removed, either by
 * another product's real stockout pattern or by a calibrated sell-out. Share of the removed demand each
 * correction put back (over 100% means it overshot).
 */
export const corrections = [
  { name: 'No correction', how: 'Use sales as demand.', realPattern: 0, sellOut: 0 },
  { name: 'Day rule', how: 'Count a day as in stock if it sold anything.', realPattern: 12, sellOut: 0 },
  { name: 'In-stock hours', how: 'Scale sales by the share of hours the item was on the shelf.', realPattern: 113, sellOut: 85 },
  { name: 'Hour-of-day profile', how: 'Weight each in-stock hour by how much that hour normally sells.', realPattern: 97, sellOut: 64 },
] as const;

export const studyCitation =
  `Spark Inventory (2026). How much demand do stockouts hide? An analysis of ${dataset.storeProductDays.toLocaleString('en-US')} store-product days of hourly sales and stock data (FreshRetailNet-LT). https://sparkinventory.com${STUDY_PATH}/`;

export const stockoutStudyFaqs = [
  {
    question: 'How much demand do stockouts hide?',
    answer: `In this study of ${dataset.storeProductDays.toLocaleString('en-US')} store-product days of fresh grocery data, stockouts hid an estimated 22% to 25% of demand. Hidden demand ran near 30% in summer and about 15% in late autumn and winter. The range comes from two estimation methods, and both tend to underestimate when items sell out, so the true figure is more likely higher than lower.`,
  },
  {
    question: 'Why do sales understate demand?',
    answer: 'Sales only record what was on the shelf to sell. When an item runs out, customers who wanted it leave without buying it, or buy something else, and none of that appears in the sales history. A forecast trained on those sales learns the shortage as if it were low demand, which leads to ordering too little and running out again.',
  },
  {
    question: 'Why does a zero-sales day miss most stockouts?',
    answer: `Most stockouts happen late in the day, after the item has already sold. In this data, ${headline.stockoutHoursOnSellingDays}% of out-of-stock hours fell on days that still recorded a sale, so a rule that only flags days with no sales treats about nine in ten stockout days as normal. Stockouts climbed from 8% of the 06:00 hour to 44% of the 21:00 hour.`,
  },
  {
    question: 'How do you estimate lost sales from stockouts?',
    answer: 'Measure how long the item was actually available, then scale the sales you saw up to a full period. The more precise the availability record, the better: in a controlled test, scaling by in-stock hours or by an hour-of-day sales profile recovered most of the missing demand, while a day-level rule recovered 12% or less.',
  },
  {
    question: 'Does this apply to my business?',
    answer: 'The data comes from fresh grocery stores in China, where products sell many times a day and shelves empty in the evening. The size of the effect will differ for other products and countries, but the mechanism is general: any item that runs out records lower sales than its real demand, and a day-level check misses stockouts that start after the first sale.',
  },
  {
    question: 'Can I use these figures?',
    answer: 'Yes. Cite this page as the source and credit the FreshRetailNet-LT dataset by Dingdong-Inc (CC BY 4.0). Please keep the dataset label (fresh grocery, China, June 2023 to July 2025) next to any figure you quote.',
  },
] as const;
