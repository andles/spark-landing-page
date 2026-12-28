import { describe, expect, it } from 'vitest';
import { depositSplit } from './proformaInvoice';

describe('depositSplit', () => {
  it('splits the total into deposit and balance', () => {
    expect(depositSplit(310.12, 30)).toEqual({ deposit: 93.04, balance: 217.08 });
  });

  it('keeps deposit plus balance equal to the total after rounding', () => {
    const { deposit, balance } = depositSplit(100.01, 33.3333);
    expect(Math.round((deposit + balance) * 100) / 100).toBe(100.01);
  });

  it('treats blank, negative or non-numeric percents as no deposit', () => {
    expect(depositSplit(500, Number.NaN)).toEqual({ deposit: 0, balance: 500 });
    expect(depositSplit(500, -10)).toEqual({ deposit: 0, balance: 500 });
  });

  it('caps the deposit at the full amount and ignores a bad total', () => {
    expect(depositSplit(500, 150)).toEqual({ deposit: 500, balance: 0 });
    expect(depositSplit(Number.NaN, 30)).toEqual({ deposit: 0, balance: 0 });
  });
});
