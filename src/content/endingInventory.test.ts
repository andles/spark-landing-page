import { describe, expect, it } from 'vitest';
import { calculateEndingInventory } from './endingInventory';

const base = { beginning: 40000, purchases: 25000, cogs: 30000, ending: 35000 };

describe('calculateEndingInventory', () => {
  it('solves ending inventory: beginning + purchases - COGS', () => {
    const out = calculateEndingInventory({ ...base, ending: Number.NaN, solveFor: 'ending' });
    expect(out.ok && out.result.ending).toBe(35000);
    expect(out.ok && out.result.available).toBe(65000);
    expect(out.ok && out.result.averageInventory).toBe(37500);
    expect(out.ok && out.result.turnover).toBeCloseTo(0.8);
  });

  it('solves beginning inventory: ending + COGS - purchases', () => {
    const out = calculateEndingInventory({ ...base, beginning: Number.NaN, solveFor: 'beginning' });
    expect(out.ok && out.result.beginning).toBe(40000);
  });

  it('solves COGS: beginning + purchases - ending', () => {
    const out = calculateEndingInventory({ ...base, cogs: Number.NaN, solveFor: 'cogs' });
    expect(out.ok && out.result.cogs).toBe(30000);
  });

  it('reports inputs that cannot all be true instead of a negative answer', () => {
    expect(calculateEndingInventory({ ...base, cogs: 90000, solveFor: 'ending' })).toEqual({ ok: false, reason: 'negative' });
    expect(calculateEndingInventory({ ...base, purchases: 90000, solveFor: 'beginning' })).toEqual({ ok: false, reason: 'negative' });
  });

  it('asks for missing or negative inputs', () => {
    expect(calculateEndingInventory({ ...base, purchases: Number.NaN, solveFor: 'ending' })).toEqual({ ok: false, reason: 'missing' });
    expect(calculateEndingInventory({ ...base, beginning: -1, solveFor: 'cogs' })).toEqual({ ok: false, reason: 'missing' });
  });

  it('has no turnover when there was no inventory at either end', () => {
    const out = calculateEndingInventory({ beginning: 0, purchases: 500, cogs: 500, ending: 0, solveFor: 'ending' });
    expect(out.ok && out.result.turnover).toBeNull();
  });
});
