// Landed cost math for the landed cost calculator page. Every input is a
// hypothetical the visitor types in; nothing here is Spark data.
//
// Landed cost = product cost + freight + insurance + duties + other charges.
// Shipment-level charges are spread across the lines of one shipment, either
// by each line's share of the product value or by its share of the units.

export type AllocationMethod = 'value' | 'quantity';

export interface LandedCostLine {
  name: string;
  quantity: number;
  /** Supplier price per unit, before any shipment charges. */
  unitCost: number;
}

export interface LandedCostCharges {
  /** Ocean, air, parcel or truck freight for the whole shipment. */
  freight: number;
  /** Cargo insurance for the whole shipment. */
  insurance: number;
  /** Duty as a percentage of product value (customs value). */
  dutyRatePct: number;
  /** Broker fees, port and handling charges, inspection, and anything else for the shipment. */
  other: number;
}

export interface LandedCostLineResult {
  name: string;
  quantity: number;
  unitCost: number;
  productValue: number;
  /** Freight, insurance and other charges assigned to this line. */
  allocatedCharges: number;
  /** Duty on this line's product value. */
  duty: number;
  landedTotal: number;
  landedUnitCost: number;
  /** How much landed cost adds to the supplier price, as a percent of it. Null when the unit cost is zero. */
  upliftPct: number | null;
}

export interface LandedCostResult {
  lines: LandedCostLineResult[];
  productValue: number;
  duty: number;
  shipmentCharges: number;
  landedTotal: number;
  /** Everything on top of product cost, as a percent of product value. Null when product value is zero. */
  upliftPct: number | null;
}

export type LandedCostOutcome =
  | { ok: true; result: LandedCostResult }
  | { ok: false; reason: 'missing' | 'no-units' };

const finite = (n: number) => typeof n === 'number' && Number.isFinite(n);

/**
 * Duty is charged on each line's own value, so it never needs allocating.
 * Freight, insurance and other charges are allocated by value or by quantity.
 * Allocating by value needs some product value; when every line is free, the
 * charges fall back to quantity so they are still assigned.
 */
export function calculateLandedCost(
  lines: LandedCostLine[],
  charges: LandedCostCharges,
  method: AllocationMethod,
): LandedCostOutcome {
  const chargeValues = [charges.freight, charges.insurance, charges.dutyRatePct, charges.other];
  if (chargeValues.some((n) => !finite(n) || n < 0)) return { ok: false, reason: 'missing' };
  if (lines.some((l) => !finite(l.quantity) || !finite(l.unitCost) || l.quantity < 0 || l.unitCost < 0)) {
    return { ok: false, reason: 'missing' };
  }
  const counted = lines.filter((l) => l.quantity > 0);
  const totalUnits = counted.reduce((sum, l) => sum + l.quantity, 0);
  if (totalUnits === 0) return { ok: false, reason: 'no-units' };

  const productValue = counted.reduce((sum, l) => sum + l.quantity * l.unitCost, 0);
  const shipmentCharges = charges.freight + charges.insurance + charges.other;
  const byValue = method === 'value' && productValue > 0;

  const results = counted.map((l) => {
    const lineValue = l.quantity * l.unitCost;
    const share = byValue ? lineValue / productValue : l.quantity / totalUnits;
    const allocatedCharges = shipmentCharges * share;
    const duty = lineValue * (charges.dutyRatePct / 100);
    const landedTotal = lineValue + allocatedCharges + duty;
    const landedUnitCost = landedTotal / l.quantity;
    return {
      name: l.name,
      quantity: l.quantity,
      unitCost: l.unitCost,
      productValue: lineValue,
      allocatedCharges,
      duty,
      landedTotal,
      landedUnitCost,
      upliftPct: l.unitCost > 0 ? ((landedUnitCost - l.unitCost) / l.unitCost) * 100 : null,
    };
  });

  const duty = results.reduce((sum, r) => sum + r.duty, 0);
  const landedTotal = productValue + shipmentCharges + duty;
  return {
    ok: true,
    result: {
      lines: results,
      productValue,
      duty,
      shipmentCharges,
      landedTotal,
      upliftPct: productValue > 0 ? ((landedTotal - productValue) / productValue) * 100 : null,
    },
  };
}

export const landedCostFaqs = [
  {
    question: 'What is landed cost?',
    answer: 'Landed cost is the total cost of getting one unit of a product into your warehouse and ready to sell: the supplier price plus freight, insurance, customs duties, broker and port fees, and any handling on the way. It is the true cost of the stock you hold, and the number your margins, prices and inventory value should be built on.',
  },
  {
    question: 'What is the landed cost formula?',
    answer: 'Landed cost = product cost + freight + insurance + duties + other charges. Per unit, divide the total by the units received. For example, 1,000 units at $8.00 with $900 of freight, $60 of insurance, 5% duty ($400) and $240 of broker and port fees land at $9,600, or $9.60 a unit, 20% above the supplier price.',
  },
  {
    question: 'How do you calculate landed cost per unit when a shipment has several products?',
    answer: 'Charge duty on each product’s own value, then split the shipment-wide charges (freight, insurance, fees) across the lines. Split by value when the costs track what the goods are worth, such as insurance and value-based fees. Split by quantity when every unit takes roughly the same space. For bulky, cheap items, splitting by weight or cubic volume is fairer still; use the same method every time so margins compare.',
  },
  {
    question: 'Is landed cost the same as cost of goods sold?',
    answer: 'No, but it feeds it. Landed cost is what a unit cost you to bring in; it becomes the unit cost on your inventory records. Cost of goods sold is the landed cost of the units you actually sold in a period. Under US accounting rules, inbound freight and duties belong in inventory cost, so leaving them out understates inventory and overstates margin.',
  },
  {
    question: 'Are duties calculated on the product cost or the landed cost?',
    answer: 'In the US, duty is charged on the customs value, which is normally the price paid for the goods and excludes international freight and insurance. Other places, including the EU and the UK, charge duty on a value that includes freight and insurance to the border. Check the rule for your destination and the tariff code of each product; this calculator charges duty on product value.',
  },
  {
    question: 'What costs are usually left out of landed cost?',
    answer: 'The most often forgotten are domestic freight from the port to your warehouse, customs broker fees, port and terminal handling, currency conversion fees, and inspection or testing. Outbound shipping to customers and warehouse rent are not part of landed cost; they are operating costs.',
  },
  {
    question: 'How much does landed cost add to the supplier price?',
    answer: 'It varies widely with the product, the route and the tariff. Light, high-value items shipped by sea may add only a few percent. Bulky, low-value items, air freight, or goods with high duty rates can add a large share of the supplier price. Work it out per shipment rather than applying one flat uplift to everything.',
  },
  {
    question: 'How does Spark Inventory handle landed cost?',
    answer: 'On a received purchase order, Spark lets you add freight, duty and other expenses and spread them across the lines by quantity or by amount. Received stock is valued at that landed cost in its cost layers, so inventory value, cost of goods sold and margins use the full cost rather than the supplier price.',
  },
] as const;
