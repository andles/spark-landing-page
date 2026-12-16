import { describe, expect, it } from 'vitest';
import { addDays, estimateBackorder } from './backorder';

const base = { ordered: 50, available: 20, onOrder: 0, leadTimeDays: 21, daysSincePoPlaced: 0, handlingDays: 2 };

describe('estimateBackorder', () => {
  it('ships what is on hand and backorders the rest', () => {
    const r = estimateBackorder(base);
    expect(r).toMatchObject({ shipNow: 20, backordered: 30, coveredByOpenPo: false, toOrder: 30, daysUntilShip: 23 });
  });

  it('uses the remaining lead time of an open purchase order that covers the gap', () => {
    const r = estimateBackorder({ ...base, onOrder: 40, daysSincePoPlaced: 15 });
    expect(r).toMatchObject({ backordered: 30, coveredByOpenPo: true, toOrder: 0, daysUntilShip: 8 });
  });

  it('waits a full lead time when the open purchase order is too small', () => {
    const r = estimateBackorder({ ...base, onOrder: 10, daysSincePoPlaced: 15 });
    expect(r).toMatchObject({ toOrder: 20, daysUntilShip: 23 });
  });

  it('has no backorder when stock covers the order', () => {
    expect(estimateBackorder({ ...base, available: 80 })).toMatchObject({ shipNow: 50, backordered: 0, toOrder: 0, daysUntilShip: 0 });
  });

  it('rejects empty or negative inputs', () => {
    expect(estimateBackorder({ ...base, ordered: 0 })).toBeNull();
    expect(estimateBackorder({ ...base, available: -1 })).toBeNull();
    expect(estimateBackorder({ ...base, leadTimeDays: Number.NaN })).toBeNull();
  });
});

describe('addDays', () => {
  it('adds days to a calendar date across month and year ends', () => {
    expect(addDays('2026-12-15', 23)).toBe('2027-01-07');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-03-08', 1)).toBe('2026-03-09');
  });

  it('returns null for anything that is not YYYY-MM-DD', () => {
    expect(addDays('12/15/2026', 1)).toBeNull();
    expect(addDays('', 1)).toBeNull();
  });
});
