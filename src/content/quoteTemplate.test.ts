import { describe, expect, it } from 'vitest';
import { calculateQuote, quoteValidUntil } from './quoteTemplate';

describe('calculateQuote', () => {
  it('applies line discounts, then tax on the subtotal, then shipping', () => {
    const totals = calculateQuote(
      [
        { quantity: 24, unitPrice: 6.5, discountPct: 10 },
        { quantity: 6, unitPrice: 18, discountPct: 0 },
      ],
      8,
      25,
    );
    expect(totals.lineTotals).toEqual([140.4, 108]);
    expect(totals.listTotal).toBe(264);
    expect(totals.discount).toBe(15.6);
    expect(totals.subtotal).toBe(248.4);
    expect(totals.tax).toBe(19.87);
    expect(totals.total).toBe(293.27);
  });

  it('treats blank or negative values as zero and caps discounts at 100%', () => {
    const totals = calculateQuote(
      [
        { quantity: Number.NaN, unitPrice: 5, discountPct: 0 },
        { quantity: 2, unitPrice: 10, discountPct: 120 },
        { quantity: 1, unitPrice: 30, discountPct: -10 },
      ],
      -5,
      -10,
    );
    expect(totals.lineTotals).toEqual([0, 0, 30]);
    expect(totals.discount).toBe(20);
    expect(totals.tax).toBe(0);
    expect(totals.shipping).toBe(0);
    expect(totals.total).toBe(30);
  });
});

describe('quoteValidUntil', () => {
  it('adds calendar days across month, year and leap-day boundaries', () => {
    expect(quoteValidUntil('2026-12-30', 30)).toBe('2027-01-29');
    expect(quoteValidUntil('2027-01-31', 1)).toBe('2027-02-01');
    expect(quoteValidUntil('2028-02-28', 1)).toBe('2028-02-29');
    expect(quoteValidUntil('2027-02-28', 1)).toBe('2027-03-01');
    expect(quoteValidUntil('2026-03-07', 2)).toBe('2026-03-09');
  });

  it('gives the same day for every day of a year, whatever the time zone', () => {
    for (let i = 0; i < 365; i += 1) {
      const issue = new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
      const expected = new Date(Date.UTC(2026, 0, 1 + i + 15)).toISOString().slice(0, 10);
      expect(quoteValidUntil(issue, 15)).toBe(expected);
    }
  });

  it('returns an empty string for a missing or impossible day and ignores bad day counts', () => {
    expect(quoteValidUntil('', 30)).toBe('');
    expect(quoteValidUntil('2026-02-30', 30)).toBe('');
    expect(quoteValidUntil('12/30/2026', 30)).toBe('');
    expect(quoteValidUntil('2026-12-30', Number.NaN)).toBe('2026-12-30');
    expect(quoteValidUntil('2026-12-30', -5)).toBe('2026-12-30');
  });
});
