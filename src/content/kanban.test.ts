import { describe, expect, it } from 'vitest';
import { calculateKanban } from './kanban';

describe('calculateKanban', () => {
  it('rounds the number of cards up', () => {
    const r = calculateKanban({ dailyDemand: 40, leadTimeDays: 5, safetyPct: 20, containerQty: 50 })!;
    expect(r.leadTimeDemand).toBe(200);
    expect(r.withSafety).toBeCloseTo(240);
    expect(r.cards).toBe(5);
    expect(r.maxStock).toBe(250);
    expect(r.binSize).toBe(240);
    expect(r.binDays).toBe(6);
  });

  it('does not add a card for float noise on an exact multiple', () => {
    // 10 × 3 × 1.1 = 33.000000000000004 in floating point
    expect(calculateKanban({ dailyDemand: 10, leadTimeDays: 3, safetyPct: 10, containerQty: 11 })!.cards).toBe(3);
    expect(calculateKanban({ dailyDemand: 10, leadTimeDays: 3, safetyPct: 10, containerQty: 11 })!.binSize).toBe(33);
  });

  it('needs at least one card', () => {
    expect(calculateKanban({ dailyDemand: 1, leadTimeDays: 1, safetyPct: 0, containerQty: 500 })!.cards).toBe(1);
  });

  it('rejects zero or invalid inputs', () => {
    expect(calculateKanban({ dailyDemand: 0, leadTimeDays: 5, safetyPct: 0, containerQty: 10 })).toBeNull();
    expect(calculateKanban({ dailyDemand: 5, leadTimeDays: 5, safetyPct: -1, containerQty: 10 })).toBeNull();
    expect(calculateKanban({ dailyDemand: 5, leadTimeDays: 5, safetyPct: 0, containerQty: 0 })).toBeNull();
    expect(calculateKanban({ dailyDemand: 5, leadTimeDays: Number.NaN, safetyPct: 0, containerQty: 10 })).toBeNull();
  });
});
