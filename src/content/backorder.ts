// Backorder math for the public "what is a backorder" page. Every input is a
// hypothetical the visitor types in; nothing here is Spark data.

export interface BackorderInput {
  /** Units the customer ordered. */
  ordered: number;
  /** Units on hand and free to ship today. */
  available: number;
  /** Units already on an open purchase order for this item. */
  onOrder: number;
  /** Supplier lead time in days, counted from today when nothing is on order yet. */
  leadTimeDays: number;
  /** Days already gone since the open purchase order was placed. */
  daysSincePoPlaced: number;
  /** Days to receive, put away and ship once stock lands. */
  handlingDays: number;
}

export interface BackorderResult {
  shipNow: number;
  backordered: number;
  /** True when the open purchase order covers the backordered units. */
  coveredByOpenPo: boolean;
  /** Units still to order from the supplier. */
  toOrder: number;
  /** Days from today until the backordered units can ship. */
  daysUntilShip: number;
}

const whole = (value: number) => Number.isFinite(value) && value >= 0;

export function estimateBackorder(input: BackorderInput): BackorderResult | null {
  const { ordered, available, onOrder, leadTimeDays, daysSincePoPlaced, handlingDays } = input;
  if (![ordered, available, onOrder, leadTimeDays, daysSincePoPlaced, handlingDays].every(whole) || ordered === 0) return null;

  const shipNow = Math.min(ordered, available);
  const backordered = ordered - shipNow;
  const coveredByOpenPo = backordered > 0 && onOrder >= backordered;
  const toOrder = backordered > 0 ? Math.max(0, backordered - onOrder) : 0;
  let daysUntilShip = 0;
  if (backordered > 0) {
    // Units on the open PO arrive when its remaining lead time runs out; anything
    // still to order takes a full lead time from today.
    const openPoDays = Math.max(0, leadTimeDays - daysSincePoPlaced);
    const arrival = toOrder > 0 ? leadTimeDays : openPoDays;
    daysUntilShip = Math.ceil(arrival + handlingDays);
  }
  return { shipNow, backordered, coveredByOpenPo, toOrder, daysUntilShip };
}

/** Adds whole days to a YYYY-MM-DD calendar date, without any time zone. */
export function addDays(isoDate: string, days: number): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return null;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export const backorderFaqs = [
  {
    question: 'What is a backorder?',
    answer: 'A backorder is an order, or part of an order, for an item that is out of stock right now but that the seller still accepts and will ship when new stock arrives. The customer keeps their place in line instead of being turned away.',
  },
  {
    question: 'What does "backordered" mean when I buy something?',
    answer: 'It means the seller took your order but does not have the item on the shelf yet. It will ship when the seller receives more from its supplier. You are usually charged when it ships, though some stores charge at checkout, so check the store\'s policy.',
  },
  {
    question: 'How long do backorders take?',
    answer: 'As long as it takes the seller to get the item back in stock: the supplier\'s lead time, plus shipping to the seller and the time to receive it and ship it on. That can be a few days for a local supplier or several weeks for imported goods.',
  },
  {
    question: 'What is the difference between backordered and out of stock?',
    answer: 'Out of stock means the item is not available and usually cannot be ordered. Backordered means it is not available yet, but you can order it now and it will ship when stock arrives.',
  },
  {
    question: 'What is the difference between a backorder and a pre-order?',
    answer: 'A pre-order is for a product that has not been released yet. A backorder is for a product that already exists but has temporarily run out.',
  },
  {
    question: 'Are backorders good or bad for a business?',
    answer: 'Both. They keep a sale you would otherwise lose and show demand is ahead of supply. But long or frequent backorders cost cancellations, support time and repeat customers. Track your backorder rate and fix the reorder points behind it.',
  },
  {
    question: 'How do you reduce backorders?',
    answer: 'Reorder earlier for the items that run out: set reorder points from real demand and supplier lead time, carry safety stock for the items customers wait on most, and chase suppliers whose deliveries come in late or short.',
  },
  {
    question: 'How does Spark Inventory handle backorders?',
    answer: 'Spark flags sales order lines that are waiting on stock, can add the backordered quantity to a purchase order for each item\'s default supplier, and can draft an email to the customer for you to approve before it is sent. When a supplier only ships part of an order without a date, Spark estimates when the rest will arrive from that supplier\'s lead time.',
  },
] as const;
