import { describe, expect, it } from 'vitest';
import { calculateCosting } from './fifoLifo';

const layers = [
  { units: 100, unitCost: 10 },
  { units: 200, unitCost: 12 },
  { units: 100, unitCost: 15 },
];

describe('calculateCosting', () => {
  it('costs 250 units sold under FIFO, LIFO and average', () => {
    const r = calculateCosting(layers, 250);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.totalCost).toBe(4900);
    expect(r.endingUnits).toBe(150);
    expect(r.fifo.cogs).toBe(100 * 10 + 150 * 12);
    expect(r.fifo.endingInventory).toBe(50 * 12 + 100 * 15);
    expect(r.lifo.cogs).toBe(100 * 15 + 150 * 12);
    expect(r.lifo.endingInventory).toBe(50 * 12 + 100 * 10);
    expect(r.average.cogs).toBe(3062.5);
    expect(r.fifo.unitsFromLayer).toEqual([100, 150, 0]);
    expect(r.lifo.unitsFromLayer).toEqual([0, 150, 100]);
  });

  it('keeps COGS + ending inventory equal to goods available for every method', () => {
    const r = calculateCosting(layers, 137);
    if (!r.ok) throw new Error('expected ok');
    for (const m of [r.fifo, r.lifo, r.average]) expect(m.cogs + m.endingInventory).toBeCloseTo(r.totalCost, 2);
  });

  it('refuses to sell more than is available', () => {
    expect(calculateCosting(layers, 401)).toEqual({ ok: false, reason: 'oversold', totalUnits: 400 });
    expect(calculateCosting([], 1)).toEqual({ ok: false, reason: 'no-stock', totalUnits: 0 });
  });

  it('treats blank rows as empty', () => {
    const r = calculateCosting([...layers, { units: Number.NaN, unitCost: Number.NaN }], 0);
    expect(r.ok && r.fifo.cogs).toBe(0);
  });
});
