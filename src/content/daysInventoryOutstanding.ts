// Math and copy for the free days inventory outstanding (DIO) and cash
// conversion cycle calculator. Every value is typed in by the visitor;
// nothing here is Spark data.

export interface DioInput {
  /** Inventory at cost at the start of the period. */
  beginningInventory: number;
  /** Inventory at cost at the end of the period. Leave beginning blank to use ending only. */
  endingInventory: number;
  /** Cost of goods sold over the period. */
  costOfGoodsSold: number;
  /** Days in the period (365 for a year). */
  periodDays: number;
  /** Optional: revenue for the period, for days sales outstanding. */
  revenue?: number;
  /** Optional: accounts receivable at the end of the period. */
  accountsReceivable?: number;
  /** Optional: accounts payable at the end of the period. */
  accountsPayable?: number;
}

export interface DioResult {
  averageInventory: number;
  /** Days inventory outstanding: average inventory ÷ COGS × days. */
  dio: number;
  /** Inventory turnover for the period: COGS ÷ average inventory. */
  turnover: number;
  /** Days sales outstanding, when revenue and receivables are given. */
  dso?: number;
  /** Days payables outstanding, when payables are given. */
  dpo?: number;
  /** DIO + DSO − DPO, when both DSO and DPO are available. */
  cashConversionCycle?: number;
}

const positive = (value: number | undefined) => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0);

/**
 * Average inventory is the mean of beginning and ending inventory. When only
 * one of the two is given, that one is used on its own. Returns null when
 * inventory, COGS or the period is missing.
 */
export function calculateDio(input: DioInput): DioResult | null {
  const begin = positive(input.beginningInventory);
  const end = positive(input.endingInventory);
  const averageInventory = begin > 0 && end > 0 ? (begin + end) / 2 : begin || end;
  const cogs = positive(input.costOfGoodsSold);
  const days = positive(input.periodDays);
  if (averageInventory === 0 || cogs === 0 || days === 0) return null;

  const result: DioResult = { averageInventory, dio: (averageInventory / cogs) * days, turnover: cogs / averageInventory };
  const revenue = positive(input.revenue);
  if (revenue > 0 && input.accountsReceivable !== undefined && Number.isFinite(input.accountsReceivable)) {
    result.dso = (Math.max(0, input.accountsReceivable) / revenue) * days;
  }
  if (input.accountsPayable !== undefined && Number.isFinite(input.accountsPayable)) {
    result.dpo = (Math.max(0, input.accountsPayable) / cogs) * days;
  }
  if (result.dso !== undefined && result.dpo !== undefined) {
    result.cashConversionCycle = result.dio + result.dso - result.dpo;
  }
  return result;
}

export const dioLevers = [
  { name: 'Buy closer to demand', why: 'Order to a forecast instead of last year’s quantities, so new stock arrives about when it will sell.' },
  { name: 'Order smaller, more often', why: 'Where ordering costs allow, smaller orders keep less stock on the shelf between deliveries.' },
  { name: 'Clear dead and slow stock', why: 'A few items with a year of supply can add weeks to the whole business’s DIO.' },
  { name: 'Shorten supplier lead times', why: 'Shorter, steadier lead times need less safety stock to cover the wait.' },
  { name: 'Look per SKU, not just in total', why: 'A healthy total DIO can hide fast sellers that run out next to slow ones that tie up cash.' },
] as const;

export const dioFaqs = [
  {
    question: 'What is days inventory outstanding?',
    answer: 'Days inventory outstanding (DIO) is the average number of days stock sits before it is sold. It is also called days sales of inventory (DSI), days in inventory or inventory days. Lower DIO means cash comes back from inventory faster.',
  },
  {
    question: 'What is the DIO formula?',
    answer: 'DIO = average inventory ÷ cost of goods sold × days in the period. Average inventory is (beginning inventory + ending inventory) ÷ 2, at cost. For a year, use 365 days. Some analysts use ending inventory instead of the average.',
  },
  {
    question: 'How is DIO related to inventory turnover?',
    answer: 'They are two views of the same number. Inventory turnover = cost of goods sold ÷ average inventory, and DIO = days in the period ÷ turnover. Six turns a year is about 61 days of inventory.',
  },
  {
    question: 'What is a good days inventory outstanding?',
    answer: 'It depends on what you sell. Fresh food and fast-moving consumer goods can run under 30 days, while furniture, spare parts and jewelry often run well over 100. Compare against your own history and similar businesses, and look at it per product, not just in total.',
  },
  {
    question: 'What is the cash conversion cycle?',
    answer: 'The cash conversion cycle is how long cash is tied up between paying for stock and getting paid by customers: DIO + days sales outstanding (DSO) − days payables outstanding (DPO). DSO = accounts receivable ÷ revenue × days, and DPO = accounts payable ÷ cost of goods sold × days.',
  },
  {
    question: 'Is a high DIO bad?',
    answer: 'Usually it means cash is sitting on shelves, with storage, insurance and the risk of stock going obsolete. But a DIO that is too low can mean you are running out and losing sales. The goal is enough stock to cover demand over the lead time, not the lowest possible number.',
  },
  {
    question: 'Should DIO use cost of goods sold or revenue?',
    answer: 'Cost of goods sold, because inventory is valued at cost. Dividing by revenue mixes in your markup and makes DIO look shorter than it is.',
  },
  {
    question: 'How does Spark Inventory show days of inventory?',
    answer: 'Spark shows days on hand for every SKU and warehouse, looking forward from Demand ESP’s forecast instead of back at last period’s sales. Stock beyond 180 days of supply counts as excess by default, units with no demand are flagged as dead stock, and excess stock is priced as a monthly carrying cost.',
  },
] as const;
