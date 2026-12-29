import { describe, expect, it } from 'vitest';
import { reconcile } from './reconciliation';

describe('reconcile', () => {
  const lines = [
    { sku: 'A', onRecord: 120, counted: 114, unitCost: 8 },
    { sku: 'B', onRecord: 40, counted: 40, unitCost: 25 },
    { sku: 'C', onRecord: 0, counted: 5, unitCost: 10 },
  ];

  it('works out variance per line in units, dollars and percent', () => {
    const r = reconcile(lines)!;
    expect(r.lines[0]).toMatchObject({ units: -6, value: -48, pct: -5 });
    expect(r.lines[1]).toMatchObject({ units: 0, value: 0, pct: 0 });
    expect(r.lines[2]).toMatchObject({ units: 5, value: 50, pct: null });
  });

  it('keeps overs and shorts apart in the gross variance', () => {
    const r = reconcile(lines)!;
    expect(r.netValue).toBe(2);
    expect(r.grossValue).toBe(98);
    expect(r.recordValue).toBe(1960);
    expect(r.countedValue).toBe(1962);
    expect(r.matched).toBe(1);
    expect(r.accuracy).toBeCloseTo(100 / 3);
  });

  it('rejects empty lists and negative or blank values', () => {
    expect(reconcile([])).toBeNull();
    expect(reconcile([{ sku: 'A', onRecord: -1, counted: 0, unitCost: 1 }])).toBeNull();
    expect(reconcile([{ sku: 'A', onRecord: 1, counted: Number.NaN, unitCost: 1 }])).toBeNull();
  });
});
