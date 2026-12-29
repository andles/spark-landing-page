import { describe, expect, it } from 'vitest';
import { calculateCreditMemo } from './creditMemo';

describe('calculateCreditMemo', () => {
  it('credits each line at its sold price, less its discount, plus tax', () => {
    const totals = calculateCreditMemo(
      [
        { quantity: 4, unitPrice: 18, discountPct: 10 },
        { quantity: 2, unitPrice: 6.5, discountPct: 0 },
      ],
      8,
    );
    expect(totals.lineCredits).toEqual([64.8, 13]);
    expect(totals.subtotal).toBe(77.8);
    expect(totals.tax).toBe(6.22);
    expect(totals.totalCredit).toBe(84.02);
    expect(totals.balanceAfter).toBeNull();
    expect(totals.excessCredit).toBe(0);
  });

  it('works out the balance left on the original invoice', () => {
    const totals = calculateCreditMemo([{ quantity: 1, unitPrice: 100, discountPct: 0 }], 0, 450);
    expect(totals.balanceAfter).toBe(350);
    expect(totals.excessCredit).toBe(0);
  });

  it('reports credit beyond the invoice total instead of a negative balance', () => {
    const totals = calculateCreditMemo([{ quantity: 3, unitPrice: 100, discountPct: 0 }], 0, 250);
    expect(totals.balanceAfter).toBe(0);
    expect(totals.excessCredit).toBe(50);
  });

  it('treats blank or negative values as zero and caps discounts at 100%', () => {
    const totals = calculateCreditMemo(
      [
        { quantity: Number.NaN, unitPrice: 10, discountPct: 0 },
        { quantity: 2, unitPrice: 10, discountPct: 150 },
        { quantity: 1, unitPrice: 30, discountPct: -5 },
      ],
      -3,
      Number.NaN,
    );
    expect(totals.lineCredits).toEqual([0, 0, 30]);
    expect(totals.tax).toBe(0);
    expect(totals.totalCredit).toBe(30);
    expect(totals.balanceAfter).toBeNull();
  });
});
