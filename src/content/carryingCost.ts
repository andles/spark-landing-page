// Inventory carrying cost math for the carrying cost calculator page. Every
// input is a hypothetical the visitor types in; nothing here is Spark data.
//
// Annual carrying cost = capital cost + storage + service + risk.
// Carrying cost rate = annual carrying cost ÷ average inventory value × 100.
// Holding cost per unit per year = unit cost × carrying cost rate.

export interface CarryingCostInput {
  /** Average value of inventory held over the year, at cost. */
  averageInventoryValue: number;
  /** Cost of capital as an annual percent of inventory value (borrowing rate or forgone return). */
  costOfCapitalPct: number;
  /** Warehouse rent, utilities, racking and handling labor for a year. */
  storage: number;
  /** Insurance, inventory taxes and the systems that track the stock, for a year. */
  service: number;
  /** Shrinkage, damage, spoilage and obsolescence written off in a year. */
  risk: number;
  /** Optional: one item's unit cost, for its holding cost per unit. NaN when left blank. */
  unitCost: number;
  /** Optional: days that unit sits in stock. NaN when left blank. */
  daysHeld: number;
}

export interface CarryingCostComponent {
  key: 'capital' | 'storage' | 'service' | 'risk';
  label: string;
  amount: number;
  /** This component as a percent of average inventory value. */
  ratePct: number;
  /** This component's share of the total carrying cost. Zero when the total is zero. */
  sharePct: number;
}

export interface CarryingCostResult {
  components: CarryingCostComponent[];
  annualCost: number;
  monthlyCost: number;
  /** Annual carrying cost as a percent of average inventory value. */
  ratePct: number;
  /** Null when no unit cost is given. */
  holdingCostPerUnitYear: number | null;
  holdingCostPerUnitMonth: number | null;
  /** Cost to hold one unit for the days given. Null when unit cost or days are blank. */
  holdingCostForDays: number | null;
}

export type CarryingCostOutcome = { ok: true; result: CarryingCostResult } | { ok: false; reason: 'missing' | 'no-inventory' };

const finite = (n: number) => typeof n === 'number' && Number.isFinite(n);
const optional = (n: number) => (finite(n) && n >= 0 ? n : null);

export function calculateCarryingCost(input: CarryingCostInput): CarryingCostOutcome {
  const required = [input.averageInventoryValue, input.costOfCapitalPct, input.storage, input.service, input.risk];
  if (required.some((n) => !finite(n) || n < 0)) return { ok: false, reason: 'missing' };
  const value = input.averageInventoryValue;
  if (value === 0) return { ok: false, reason: 'no-inventory' };

  const capital = (value * input.costOfCapitalPct) / 100;
  const parts: [CarryingCostComponent['key'], string, number][] = [
    ['capital', 'Capital cost', capital],
    ['storage', 'Storage', input.storage],
    ['service', 'Insurance, taxes and systems', input.service],
    ['risk', 'Shrink, damage and obsolescence', input.risk],
  ];
  const annualCost = parts.reduce((sum, [, , amount]) => sum + amount, 0);
  const ratePct = (annualCost / value) * 100;

  const unitCost = optional(input.unitCost);
  const days = optional(input.daysHeld);
  const perUnitYear = unitCost === null ? null : (unitCost * ratePct) / 100;

  return {
    ok: true,
    result: {
      components: parts.map(([key, label, amount]) => ({
        key,
        label,
        amount,
        ratePct: (amount / value) * 100,
        sharePct: annualCost === 0 ? 0 : (amount / annualCost) * 100,
      })),
      annualCost,
      monthlyCost: annualCost / 12,
      ratePct,
      holdingCostPerUnitYear: perUnitYear,
      holdingCostPerUnitMonth: perUnitYear === null ? null : perUnitYear / 12,
      holdingCostForDays: perUnitYear === null || days === null ? null : (perUnitYear * days) / 365,
    },
  };
}

export const carryingCostFaqs = [
  {
    question: 'What is inventory carrying cost?',
    answer: 'Inventory carrying cost, also called holding cost, is what it costs to keep stock on hand for a period, usually a year. It has four parts: the cost of the money tied up in the stock, the space it sits in, the insurance, taxes and systems around it, and the stock lost to shrinkage, damage and obsolescence. It is usually stated as a percent of average inventory value.',
  },
  {
    question: 'What is the inventory carrying cost formula?',
    answer: 'Carrying cost % = (capital cost + storage cost + service cost + risk cost) ÷ average inventory value × 100. For example, $80,000 of average inventory with an 8% cost of capital ($6,400), $7,200 of storage, $1,600 of insurance and taxes, and $2,400 of shrink and obsolescence costs $17,600 a year to carry, a 22% carrying cost rate.',
  },
  {
    question: 'What is the holding cost formula per unit?',
    answer: 'Holding cost per unit per year = unit cost × carrying cost rate. At a 22% rate, an item that costs $10 costs $2.20 a year to hold, or about 18 cents a month. To cost a shorter stay, multiply by the days held and divide by 365: holding that $10 item for 90 days costs about 54 cents.',
  },
  {
    question: 'What is a typical inventory carrying cost percentage?',
    answer: 'A rule of thumb often quoted is 20% to 30% of inventory value a year, but the real figure depends on interest rates, rent, the product and how fast it goes out of date. Perishable, fragile or fast-changing goods run higher; durable goods in cheap space run lower. Work out your own rate from your own costs rather than borrowing a benchmark.',
  },
  {
    question: 'What is the difference between carrying cost and holding cost?',
    answer: 'Most people use the two terms for the same thing. Some textbooks use holding cost for the physical costs of storing stock and carrying cost for the full figure including the cost of capital. In the EOQ formula, H, the holding cost per unit per year, should be the full carrying cost, capital included.',
  },
  {
    question: 'How do you calculate average inventory value?',
    answer: 'Average inventory = (beginning inventory + ending inventory) ÷ 2, at cost. For a steadier figure, average the month-end values over the year. The ending inventory calculator works out beginning, ending and average inventory from purchases and cost of goods sold.',
  },
  {
    question: 'How does carrying cost affect how much to order?',
    answer: 'Carrying cost pushes toward smaller, more frequent orders; ordering cost (the cost of placing, shipping and receiving each order) pushes toward larger, rarer ones. The economic order quantity balances the two. A higher carrying cost rate means a smaller EOQ, so a rate that is set too low quietly makes every order too big.',
  },
  {
    question: 'How can you reduce inventory carrying costs?',
    answer: 'Hold less stock that is not selling. Forecast each item so orders match demand, order slow movers in smaller lots, clear dead stock before it ages further, and negotiate shorter or more reliable lead times so you need less safety stock. Count regularly to catch shrinkage early, and review storage costs per pallet or cubic foot.',
  },
  {
    question: 'How does Spark Inventory use carrying cost?',
    answer: 'You set your carrying cost once in Spark: as a yearly percent of each item’s cost, or as a flat monthly storage charge per unit or by volume, with your cost of capital alongside. Spark prices the order plans it recommends with those settings, so suggested order sizes weigh the cost of holding stock. 3PL operators can give a client its own carrying rate.',
  },
] as const;
