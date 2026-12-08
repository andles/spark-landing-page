import { describe, expect, it } from 'vitest';
import { calculateDio } from './daysInventoryOutstanding';

describe('calculateDio', () => {
  it('uses average inventory, matching the turnover relationship', () => {
    const r = calculateDio({ beginningInventory: 120000, endingInventory: 80000, costOfGoodsSold: 600000, periodDays: 365 })!;
    expect(r.averageInventory).toBe(100000);
    expect(r.turnover).toBe(6);
    expect(r.dio).toBeCloseTo(365 / 6, 6);
    expect(r.cashConversionCycle).toBeUndefined();
  });

  it('falls back to whichever inventory value is given', () => {
    expect(calculateDio({ beginningInventory: Number.NaN, endingInventory: 50000, costOfGoodsSold: 365000, periodDays: 365 })!.dio).toBeCloseTo(50, 6);
  });

  it('returns null without COGS or inventory', () => {
    expect(calculateDio({ beginningInventory: 0, endingInventory: 0, costOfGoodsSold: 100, periodDays: 365 })).toBeNull();
    expect(calculateDio({ beginningInventory: 10, endingInventory: 10, costOfGoodsSold: 0, periodDays: 365 })).toBeNull();
  });

  it('computes DSO, DPO and the cash conversion cycle', () => {
    const r = calculateDio({ beginningInventory: 100000, endingInventory: 100000, costOfGoodsSold: 730000, periodDays: 365, revenue: 1095000, accountsReceivable: 90000, accountsPayable: 60000 })!;
    expect(r.dio).toBeCloseTo(50, 6);
    expect(r.dso).toBeCloseTo(30, 6);
    expect(r.dpo).toBeCloseTo(30, 6);
    expect(r.cashConversionCycle).toBeCloseTo(50, 6);
  });

  it('skips DSO without revenue but still gives DPO', () => {
    const r = calculateDio({ beginningInventory: 100000, endingInventory: 100000, costOfGoodsSold: 730000, periodDays: 365, accountsReceivable: 90000, accountsPayable: 60000 })!;
    expect(r.dso).toBeUndefined();
    expect(r.dpo).toBeCloseTo(30, 6);
    expect(r.cashConversionCycle).toBeUndefined();
  });
});
