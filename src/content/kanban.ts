// Kanban and two-bin math for the kanban inventory page.
// Every input is a hypothetical the visitor types in; nothing here is Spark data.
//
// Number of kanban cards N = demand per day × replenishment lead time in days
// × (1 + safety factor) ÷ container quantity, rounded up.
// Two-bin system: each bin holds the demand over the lead time plus safety,
// rounded up; when the first bin is empty, it is reordered and the second
// bin covers the wait.

export interface KanbanInput {
  dailyDemand: number;
  leadTimeDays: number;
  /** Safety factor as a percent, e.g. 20 for 20%. */
  safetyPct: number;
  containerQty: number;
}

export interface KanbanResult {
  leadTimeDemand: number;
  withSafety: number;
  cards: number;
  /** Most stock in the loop when every card is full: cards × container quantity. */
  maxStock: number;
  binSize: number;
  /** Days one bin lasts at the daily demand. */
  binDays: number;
}

const ok = (n: number) => Number.isFinite(n) && n >= 0;

export function calculateKanban(input: KanbanInput): KanbanResult | null {
  const { dailyDemand, leadTimeDays, safetyPct, containerQty } = input;
  if (![dailyDemand, leadTimeDays, safetyPct, containerQty].every(ok)) return null;
  if (dailyDemand <= 0 || leadTimeDays <= 0 || containerQty <= 0) return null;
  const leadTimeDemand = dailyDemand * leadTimeDays;
  const withSafety = leadTimeDemand * (1 + safetyPct / 100);
  // Round to 9 places first so float noise like 12.000000001 doesn't add a card.
  const cards = Math.max(1, Math.ceil(Math.round((withSafety / containerQty) * 1e9) / 1e9));
  const binSize = Math.ceil(Math.round(withSafety * 1e9) / 1e9);
  return { leadTimeDemand, withSafety, cards, maxStock: cards * containerQty, binSize, binDays: binSize / dailyDemand };
}

export const kanbanFaqs = [
  {
    question: 'What is a kanban inventory system?',
    answer: 'Kanban is a pull system: stock is replenished only when it is used. Each container of parts carries a card, and when a container is emptied its card goes back to the supplier or the line that makes it, which is the signal to refill exactly one container.',
  },
  {
    question: 'How do you calculate the number of kanban cards?',
    answer: 'Number of kanbans = daily demand × lead time in days × (1 + safety factor) ÷ container quantity, rounded up. With 40 units a day, a 5-day lead time, a 20% safety factor and containers of 50, that is 40 × 5 × 1.2 ÷ 50 = 4.8, so 5 cards.',
  },
  {
    question: 'What is a two-bin kanban system?',
    answer: 'The simplest kanban: two bins of the same part. You pick from the first bin, and when it is empty you reorder and start on the second. Each bin holds enough to cover the replenishment lead time plus a safety margin, so the second bin lasts until the refill arrives.',
  },
  {
    question: 'How big should each bin be in a two-bin system?',
    answer: 'Bin size = demand during the lead time × (1 + safety factor). At 40 a day with a 5-day lead time and 20% safety, each bin holds 240 units. If demand or lead time changes, resize the bins, or they run out or tie up cash.',
  },
  {
    question: 'What goes on a kanban card?',
    answer: 'The part number and description, the quantity per container, the supplier or making process, where the container is stored and where it goes, and the card number out of the total (for example 3 of 5). A barcode makes the reorder quick to scan.',
  },
  {
    question: 'Is kanban the same as a reorder point?',
    answer: 'They work on the same idea. A two-bin system is a reorder point you can see: the reorder point is the size of the second bin. Kanban suits steady, repetitive demand. For seasonal or lumpy demand a reorder point tied to a forecast adapts better.',
  },
  {
    question: 'Can Spark Inventory run a two-bin or kanban style system?',
    answer: 'Yes, digitally. In Spark Inventory each item has a reorder point and restock quantity per warehouse, which play the part of the second bin and the container size. Reorder recommendations list what has reached its reorder point, with supplier and lead time, and become draft purchase orders for you to review.',
  },
];
