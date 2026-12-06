import { describe, expect, it } from 'vitest';
import { calculateFillRate } from './fillRate';
import { calculateStockToSales } from './stockToSales';

describe('calculateFillRate', () => {
  it('returns the rate and the shortfall', () => {
    expect(calculateFillRate({ ordered: 1200, filled: 1140 })).toEqual({ ok: true, rate: 95, short: 60 });
    expect(calculateFillRate({ ordered: 100, filled: 88 })).toEqual({ ok: true, rate: 88, short: 12 });
    expect(calculateFillRate({ ordered: 5, filled: 5 })).toEqual({ ok: true, rate: 100, short: 0 });
  });

  it('separates a blank pair from an invalid one', () => {
    expect(calculateFillRate({ ordered: Number.NaN, filled: Number.NaN })).toEqual({ ok: false, reason: 'blank' });
    expect(calculateFillRate({ ordered: 10, filled: Number.NaN })).toEqual({ ok: false, reason: 'invalid' });
    expect(calculateFillRate({ ordered: 0, filled: 0 })).toEqual({ ok: false, reason: 'invalid' });
    expect(calculateFillRate({ ordered: 10, filled: -1 })).toEqual({ ok: false, reason: 'invalid' });
  });

  it('rejects more filled than ordered', () => {
    expect(calculateFillRate({ ordered: 10, filled: 11 })).toEqual({ ok: false, reason: 'more-filled' });
  });
});

describe('calculateStockToSales', () => {
  const base = { bomInventory: 60000, eomInventory: 54000, sales: 20000, plannedSales: 24000, targetRatio: 3 };

  it('returns stock-to-sales, inventory-to-sales and planned stock', () => {
    expect(calculateStockToSales(base)).toEqual({ ok: true, result: { stockToSales: 3, inventoryToSales: 2.85, plannedBomInventory: 72000 } });
  });

  it('leaves optional results null', () => {
    expect(calculateStockToSales({ ...base, eomInventory: Number.NaN, targetRatio: Number.NaN })).toEqual({ ok: true, result: { stockToSales: 3, inventoryToSales: null, plannedBomInventory: null } });
  });

  it('needs inventory and sales above zero', () => {
    expect(calculateStockToSales({ ...base, bomInventory: Number.NaN })).toEqual({ ok: false, reason: 'missing' });
    expect(calculateStockToSales({ ...base, sales: Number.NaN })).toEqual({ ok: false, reason: 'missing' });
    expect(calculateStockToSales({ ...base, sales: 0 })).toEqual({ ok: false, reason: 'no-sales' });
  });
});
