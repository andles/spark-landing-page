import { describe, expect, it } from 'vitest';
import { calculateSalesOrder } from './salesOrder';

const lines = [
  { sku: 'MUG-12', description: 'Ceramic mug', quantity: 24, unitPrice: 6.5 },
  { sku: 'CAR-1L', description: 'Glass carafe', quantity: 6, unitPrice: 18 },
];

describe('calculateSalesOrder', () => {
  it('totals lines, tax and shipping', () => {
    expect(calculateSalesOrder(lines, 8, 25)).toEqual({ lineTotals: [156, 108], subtotal: 264, tax: 21.12, shipping: 25, total: 310.12 });
  });

  it('rounds to cents', () => {
    const totals = calculateSalesOrder([{ sku: 'A', description: '', quantity: 3, unitPrice: 0.335 }], 7.25, 0);
    expect(totals.lineTotals).toEqual([1.01]);
    expect(totals.tax).toBe(0.07);
    expect(totals.total).toBe(1.08);
  });

  it('treats blank or negative values as zero and caps tax at 100%', () => {
    const totals = calculateSalesOrder([{ sku: '', description: '', quantity: Number.NaN, unitPrice: 5 }, { sku: '', description: '', quantity: 2, unitPrice: -4 }], 250, Number.NaN);
    expect(totals).toEqual({ lineTotals: [0, 0], subtotal: 0, tax: 0, shipping: 0, total: 0 });
    expect(calculateSalesOrder(lines, 250, 0).tax).toBe(264);
  });

  it('handles an empty order', () => {
    expect(calculateSalesOrder([], 8, 0).total).toBe(0);
  });
});
