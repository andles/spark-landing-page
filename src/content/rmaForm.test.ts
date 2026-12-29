import { describe, expect, it } from 'vitest';
import { returnReasons, summarizeRma } from './rmaForm';

describe('summarizeRma', () => {
  it('totals the lines and charges the restocking fee on buyer-reason lines only', () => {
    const summary = summarizeRma(
      [
        { quantity: 2, unitPrice: 24.5, reason: 'damaged' },
        { quantity: 6, unitPrice: 12, reason: 'no-longer-needed' },
      ],
      15,
    );
    expect(summary.lineValues).toEqual([49, 72]);
    expect(summary.returnValue).toBe(121);
    expect(summary.feeableValue).toBe(72);
    expect(summary.restockingFee).toBe(10.8);
    expect(summary.creditDue).toBe(110.2);
    expect(summary.units).toBe(8);
    expect(summary.lineCount).toBe(2);
  });

  it('never charges a fee on damaged, defective, wrong or misdescribed items', () => {
    const sellerFault = returnReasons.filter((reason) => reason.sellerFault);
    const summary = summarizeRma(sellerFault.map((reason) => ({ quantity: 1, unitPrice: 10, reason: reason.id })), 25);
    expect(summary.restockingFee).toBe(0);
    expect(summary.creditDue).toBe(summary.returnValue);
  });

  it('treats blank or negative values as zero and caps the fee at 100%', () => {
    const summary = summarizeRma(
      [
        { quantity: Number.NaN, unitPrice: 10, reason: 'ordered-by-mistake' },
        { quantity: 3, unitPrice: -5, reason: 'ordered-by-mistake' },
        { quantity: 1, unitPrice: 40, reason: 'ordered-by-mistake' },
      ],
      150,
    );
    expect(summary.returnValue).toBe(40);
    expect(summary.restockingFee).toBe(40);
    expect(summary.creditDue).toBe(0);
    expect(summary.lineCount).toBe(2);
  });

  it('keeps fee plus credit equal to the return value after rounding', () => {
    const summary = summarizeRma([{ quantity: 3, unitPrice: 3.33, reason: 'no-longer-needed' }], 12.5);
    expect(Math.round((summary.restockingFee + summary.creditDue) * 100) / 100).toBe(summary.returnValue);
  });
});
