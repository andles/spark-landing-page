import { describe, expect, it } from 'vitest';
import { calculateGmroi, gmroiFromMarginAndTurnover } from './gmroi';

describe('calculateGmroi', () => {
  it('matches the FAQ example: 200,000 ÷ 80,000 = 2.5', () => {
    const out = calculateGmroi({ netSales: 500000, cogs: 300000, beginningInventory: 90000, endingInventory: 70000 });
    if (!out.ok) throw new Error('expected ok');
    expect(out.result.grossMargin).toBe(200000);
    expect(out.result.grossMarginPct).toBeCloseTo(40);
    expect(out.result.averageInventory).toBe(80000);
    expect(out.result.gmroi).toBeCloseTo(2.5);
    expect(out.result.turnover).toBeCloseTo(3.75);
  });

  it('agrees with the margin and turnover identity', () => {
    const out = calculateGmroi({ netSales: 500000, cogs: 300000, beginningInventory: 90000, endingInventory: 70000 });
    if (!out.ok) throw new Error('expected ok');
    expect(gmroiFromMarginAndTurnover(0.4, out.result.turnover)).toBeCloseTo(out.result.gmroi);
  });

  it('reports a gross loss as a negative GMROI', () => {
    const out = calculateGmroi({ netSales: 1000, cogs: 1200, beginningInventory: 500, endingInventory: 500 });
    expect(out.ok && out.result.gmroi).toBeCloseTo(-0.4);
  });

  it('has no margin percent without sales', () => {
    const out = calculateGmroi({ netSales: 0, cogs: 0, beginningInventory: 100, endingInventory: 100 });
    expect(out.ok && out.result.grossMarginPct).toBeNull();
  });

  it('asks for inventory and valid inputs', () => {
    expect(calculateGmroi({ netSales: 10, cogs: 5, beginningInventory: 0, endingInventory: 0 })).toEqual({ ok: false, reason: 'no-inventory' });
    expect(calculateGmroi({ netSales: Number.NaN, cogs: 5, beginningInventory: 1, endingInventory: 1 })).toEqual({ ok: false, reason: 'missing' });
    expect(calculateGmroi({ netSales: 10, cogs: -5, beginningInventory: 1, endingInventory: 1 })).toEqual({ ok: false, reason: 'missing' });
  });

  it('rejects a 100% margin in the grid identity', () => {
    expect(gmroiFromMarginAndTurnover(1, 4)).toBeNull();
    expect(gmroiFromMarginAndTurnover(0.5, 4)).toBeCloseTo(4);
  });
});
