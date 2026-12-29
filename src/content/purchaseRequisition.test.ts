import { describe, expect, it } from 'vitest';
import { calculateRequisition } from './purchaseRequisition';

describe('calculateRequisition', () => {
  it('totals lines and adds tax and shipping', () => {
    const r = calculateRequisition([{ quantity: 4, unitCost: 12.5 }, { quantity: 3, unitCost: 0.333 }], 7.25);
    expect(r.lineTotals).toEqual([50, 1]);
    expect(r.subtotal).toBe(51);
    expect(r.total).toBe(58.25);
  });

  it('treats blank and negative values as zero', () => {
    const r = calculateRequisition([{ quantity: Number.NaN, unitCost: 5 }, { quantity: -2, unitCost: 5 }], Number.NaN);
    expect(r.lineTotals).toEqual([0, 0]);
    expect(r.total).toBe(0);
  });
});
