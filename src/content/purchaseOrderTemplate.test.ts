import { describe, expect, it } from 'vitest';
import { calculatePurchaseOrder } from './purchaseOrderTemplate';

const lines = [
  { sku: 'MUG-12', description: 'Ceramic mug', quantity: 120, unitCost: 3.4 },
  { sku: 'BOX-S', description: 'Gift box', quantity: 120, unitCost: 0.85 },
];

describe('calculatePurchaseOrder', () => {
  it('totals lines, then tax on the subtotal, then shipping', () => {
    const result = calculatePurchaseOrder(lines, 7.25, 45);
    expect(result.lineTotals).toEqual([408, 102]);
    expect(result.subtotal).toBe(510);
    expect(result.tax).toBe(36.98);
    expect(result.shipping).toBe(45);
    expect(result.total).toBe(591.98);
    expect(result.units).toBe(240);
  });

  it('rounds each line to cents so lines add up to the subtotal', () => {
    const result = calculatePurchaseOrder([{ sku: 'A', description: '', quantity: 3, unitCost: 0.3333 }], 0, 0);
    expect(result.lineTotals).toEqual([1]);
    expect(result.subtotal).toBe(1);
  });

  it('treats blank, negative and non-numeric values as zero', () => {
    const result = calculatePurchaseOrder([{ sku: '', description: '', quantity: Number.NaN, unitCost: -2 }, ...lines], -5, Number.NaN);
    expect(result.lineTotals[0]).toBe(0);
    expect(result.subtotal).toBe(510);
    expect(result.tax).toBe(0);
    expect(result.total).toBe(510);
  });

  it('handles an empty order', () => {
    expect(calculatePurchaseOrder([], 8, 0)).toMatchObject({ subtotal: 0, total: 0, units: 0 });
  });
});
