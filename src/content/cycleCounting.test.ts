import { describe, expect, it } from 'vitest';
import { inventoryAccuracy, planCycleCounts } from './cycleCounting';

const plan = { a: { skus: 100, countsPerYear: 12 }, b: { skus: 150, countsPerYear: 4 }, c: { skus: 250, countsPerYear: 2 }, countingDays: 250 };

describe('planCycleCounts', () => {
  it('adds up yearly counts per class and spreads them over counting days', () => {
    const result = planCycleCounts(plan);
    expect(result?.countsPerYear).toEqual({ a: 1200, b: 600, c: 500, total: 2300 });
    expect(result?.perDay).toBe(9.2);
    expect(result?.perWeek).toBeCloseTo(44.23, 2);
    expect(result?.totalSkus).toBe(500);
  });

  it('treats blank or negative classes as empty', () => {
    const result = planCycleCounts({ ...plan, b: { skus: Number.NaN, countsPerYear: 4 }, c: { skus: 250, countsPerYear: -1 } });
    expect(result?.countsPerYear.total).toBe(1200);
  });

  it('returns null with nothing to count or no counting days', () => {
    expect(planCycleCounts({ ...plan, countingDays: 0 })).toBeNull();
    expect(planCycleCounts({ ...plan, a: { skus: 0, countsPerYear: 12 }, b: { skus: 0, countsPerYear: 4 }, c: { skus: 0, countsPerYear: 2 } })).toBeNull();
  });
});

describe('inventoryAccuracy', () => {
  it('is the share of counted SKUs that matched', () => {
    expect(inventoryAccuracy(200, 188)).toBe(94);
    expect(inventoryAccuracy(10, 12)).toBe(100);
    expect(inventoryAccuracy(0, 0)).toBeNull();
  });
});
