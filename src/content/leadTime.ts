// Lead time math for the lead time calculator page. Every input is a
// hypothetical the visitor types in; nothing here is Spark data.
//
// Lead time = order processing + production + transit + receiving (days).
// Lead time demand = lead time × average daily sales.
// Expected arrival = order date + lead time (calendar days).

export interface LeadTimeInput {
  /** Days for the supplier to confirm and process the order. NaN when blank. */
  processingDays: number;
  /** Days to make or pick the goods. NaN when blank. */
  productionDays: number;
  /** Days in transit. NaN when blank. */
  transitDays: number;
  /** Days to receive, inspect and put the goods away. NaN when blank. */
  receivingDays: number;
  /** Optional: average units sold per day. NaN when blank. */
  dailySales: number;
  /** Optional: the day the order is placed, as YYYY-MM-DD. Empty when blank. */
  orderDate: string;
}

export interface LeadTimeResult {
  totalDays: number;
  /** Units you expect to sell while the order is on its way. Null without daily sales. */
  leadTimeDemand: number | null;
  /** YYYY-MM-DD. Null without a valid order date. */
  arrivalDate: string | null;
}

export type LeadTimeOutcome = { ok: true; result: LeadTimeResult } | { ok: false; reason: 'missing' | 'negative' };

const finite = (n: number) => typeof n === 'number' && Number.isFinite(n);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Adds whole calendar days to a bare YYYY-MM-DD date. Works on the date
 * itself in UTC so no time zone can shift the day. Returns null for an
 * invalid date.
 */
export function addDays(isoDate: string, days: number): string | null {
  if (!ISO_DATE.test(isoDate) || !finite(days)) return null;
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  date.setUTCDate(date.getUTCDate() + Math.round(days));
  return date.toISOString().slice(0, 10);
}

/** Blank stages count as zero; at least one stage must be above zero. */
export function calculateLeadTime(input: LeadTimeInput): LeadTimeOutcome {
  const stages = [input.processingDays, input.productionDays, input.transitDays, input.receivingDays];
  if (stages.some((n) => finite(n) && n < 0)) return { ok: false, reason: 'negative' };
  const totalDays = stages.reduce((sum, n) => sum + (finite(n) ? n : 0), 0);
  if (totalDays <= 0) return { ok: false, reason: 'missing' };
  const sales = finite(input.dailySales) && input.dailySales > 0 ? input.dailySales : null;
  return {
    ok: true,
    result: {
      totalDays,
      leadTimeDemand: sales === null ? null : totalDays * sales,
      arrivalDate: input.orderDate ? addDays(input.orderDate, totalDays) : null,
    },
  };
}

export interface LeadTimeHistory {
  count: number;
  average: number;
  shortest: number;
  longest: number;
  /** Sample standard deviation. Null with fewer than two orders. */
  stdDev: number | null;
}

/** Summarizes the actual lead times of past orders. Blank or negative entries are ignored. */
export function summarizeLeadTimes(days: readonly number[]): LeadTimeHistory | null {
  const values = days.filter((n) => finite(n) && n >= 0);
  if (values.length === 0) return null;
  const average = values.reduce((sum, n) => sum + n, 0) / values.length;
  const stdDev = values.length < 2 ? null : Math.sqrt(values.reduce((sum, n) => sum + (n - average) ** 2, 0) / (values.length - 1));
  return { count: values.length, average, shortest: Math.min(...values), longest: Math.max(...values), stdDev };
}

export const leadTimeStages = [
  { name: 'Order processing', why: 'From the day you send the purchase order to the day the supplier confirms it and starts on it. Approvals on your side count too.' },
  { name: 'Production or picking', why: 'Making the goods, or picking them from the supplier’s stock. The stage that grows most when the supplier is busy.' },
  { name: 'Transit', why: 'From the supplier’s dock to yours, including customs and any stop at a freight forwarder or port.' },
  { name: 'Receiving', why: 'Unloading, checking the delivery against the order, and putting it on the shelf where it can be sold.' },
] as const;

export const leadTimeFaqs = [
  {
    question: 'What is lead time in inventory?',
    answer: 'Lead time is the number of days between placing an order with a supplier and having the goods on your shelf, ready to sell. It covers order processing, production or picking, transit, and receiving. It decides how early you have to reorder.',
  },
  {
    question: 'How do you calculate lead time?',
    answer: 'Add up the stages: order processing + production + transit + receiving, in days. For an order you already received, subtract the order date from the date the goods were put away. For example, 2 days of processing, 10 of production, 6 in transit and 2 to receive is a 20-day lead time.',
  },
  {
    question: 'What is lead time demand?',
    answer: 'Lead time demand is how many units you expect to sell while an order is on its way: lead time in days × average daily sales. At 20 days and 15 units a day, that is 300 units. It is the starting point for a reorder point, before safety stock is added.',
  },
  {
    question: 'Should I use the average or the longest lead time?',
    answer: 'Use the average lead time in your reorder point, and cover the variation with safety stock. If you plan on the longest lead time for every order, you carry extra stock most of the time. If you plan on the shortest, you run out whenever an order is late.',
  },
  {
    question: 'How do you measure supplier lead time?',
    answer: 'For each completed purchase order, count the days from the order date to the day the goods were received. Average those over your recent orders, and look at the spread between the shortest and longest. A supplier who is always 20 days is easier to plan for than one who is 10 to 30.',
  },
  {
    question: 'What is the difference between lead time and cycle time?',
    answer: 'Lead time is measured from the customer’s or buyer’s side: from placing the order to receiving it. Cycle time is measured inside a process: how long one unit takes to make or one order takes to fulfill once work starts. Cycle time is one part of lead time.',
  },
  {
    question: 'How can I reduce lead time?',
    answer: 'Send purchase orders the day the need is clear, agree production slots with key suppliers, consolidate shipments to cut waiting at the port, and receive and shelve deliveries the day they arrive. Often the quickest win is on your own side: approvals and receiving.',
  },
  {
    question: 'How does Spark Inventory track lead time?',
    answer: 'Spark measures each supplier’s lead time from your completed purchase orders, with the average and the spread, and compares promised dates with actual receipts. Where there is no history yet, you can set default lead times for an item group or your whole workspace. Reorder recommendations use those lead times to say when to order.',
  },
] as const;
