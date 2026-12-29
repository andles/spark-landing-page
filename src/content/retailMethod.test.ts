import { describe, expect, it } from 'vitest';
import { calculateRetailMethod } from './retailMethod';

const base = { beginCost: 40000, beginRetail: 80000, purchasesCost: 110000, purchasesRetail: 170000, netSales: 190000, markdowns: 0 };

describe('calculateRetailMethod', () => {
  it('converts ending retail to cost with the cost-to-retail ratio', () => {
    const r = calculateRetailMethod(base)!;
    expect(r.availableCost).toBe(150000);
    expect(r.availableRetail).toBe(250000);
    expect(r.costRatio).toBeCloseTo(0.6);
    expect(r.endingRetail).toBe(60000);
    expect(r.endingCost).toBe(36000);
    expect(r.cogs).toBe(114000);
    expect(r.conventionalEndingCost).toBe(36000);
  });

  it('gives a lower conventional value when there are markdowns', () => {
    const r = calculateRetailMethod({ ...base, markdowns: 10000 })!;
    expect(r.endingRetail).toBe(50000);
    expect(r.costRatio).toBeCloseTo(150000 / 240000);
    expect(r.endingCost).toBe(31250);
    expect(r.conventionalEndingCost).toBe(30000);
    expect(r.conventionalCogs).toBe(120000);
  });

  it('treats blank markdowns as zero', () => {
    expect(calculateRetailMethod({ ...base, markdowns: Number.NaN })?.endingCost).toBe(36000);
  });

  it('rejects negatives, empty retail and sales above stock', () => {
    expect(calculateRetailMethod({ ...base, beginCost: -1 })).toBeNull();
    expect(calculateRetailMethod({ ...base, beginRetail: 0, purchasesRetail: 0, netSales: 0 })).toBeNull();
    expect(calculateRetailMethod({ ...base, netSales: 260000 })).toBeNull();
    expect(calculateRetailMethod({ ...base, netSales: Number.NaN })).toBeNull();
  });
});
