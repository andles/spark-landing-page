import { describe, expect, it } from 'vitest';
import { calculateCarryingCost, carryingCostFaqs, type CarryingCostInput } from './carryingCost';

const faqExample: CarryingCostInput = { averageInventoryValue: 80000, costOfCapitalPct: 8, storage: 7200, service: 1600, risk: 2400, unitCost: 10, daysHeld: 90 };

describe('calculateCarryingCost', () => {
  it('matches the worked example in the FAQ', () => {
    const out = calculateCarryingCost(faqExample);
    if (!out.ok) throw new Error('expected ok');
    const r = out.result;
    expect(r.components[0].amount).toBeCloseTo(6400);
    expect(r.annualCost).toBeCloseTo(17600);
    expect(r.ratePct).toBeCloseTo(22);
    expect(r.monthlyCost).toBeCloseTo(17600 / 12);
    expect(r.holdingCostPerUnitYear).toBeCloseTo(2.2);
    expect(r.holdingCostPerUnitMonth).toBeCloseTo(0.1833, 3);
    expect(r.holdingCostForDays).toBeCloseTo(0.5425, 3);
  });

  it('splits the total into component rates and shares', () => {
    const out = calculateCarryingCost(faqExample);
    if (!out.ok) throw new Error('expected ok');
    const { components } = out.result;
    expect(components.map((c) => c.key)).toEqual(['capital', 'storage', 'service', 'risk']);
    expect(components[1].ratePct).toBeCloseTo(9);
    expect(components.reduce((s, c) => s + c.sharePct, 0)).toBeCloseTo(100);
    expect(components.reduce((s, c) => s + c.ratePct, 0)).toBeCloseTo(out.result.ratePct);
  });

  it('leaves the per-unit figures empty when unit cost or days are blank', () => {
    const noUnit = calculateCarryingCost({ ...faqExample, unitCost: Number.NaN });
    if (!noUnit.ok) throw new Error('expected ok');
    expect(noUnit.result.holdingCostPerUnitYear).toBeNull();
    expect(noUnit.result.holdingCostForDays).toBeNull();
    const noDays = calculateCarryingCost({ ...faqExample, daysHeld: Number.NaN });
    if (!noDays.ok) throw new Error('expected ok');
    expect(noDays.result.holdingCostPerUnitYear).toBeCloseTo(2.2);
    expect(noDays.result.holdingCostForDays).toBeNull();
  });

  it('reports zero shares rather than NaN when every cost is zero', () => {
    const out = calculateCarryingCost({ ...faqExample, costOfCapitalPct: 0, storage: 0, service: 0, risk: 0 });
    if (!out.ok) throw new Error('expected ok');
    expect(out.result.ratePct).toBe(0);
    expect(out.result.components.every((c) => c.sharePct === 0)).toBe(true);
  });

  it('rejects blank or negative required inputs and zero inventory', () => {
    expect(calculateCarryingCost({ ...faqExample, storage: Number.NaN })).toEqual({ ok: false, reason: 'missing' });
    expect(calculateCarryingCost({ ...faqExample, risk: -1 })).toEqual({ ok: false, reason: 'missing' });
    expect(calculateCarryingCost({ ...faqExample, averageInventoryValue: 0 })).toEqual({ ok: false, reason: 'no-inventory' });
  });
});

describe('carryingCostFaqs', () => {
  it('uses no em dashes', () => {
    for (const faq of carryingCostFaqs) expect(`${faq.question} ${faq.answer}`).not.toContain('—');
  });
});
