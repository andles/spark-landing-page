import { describe, expect, it } from 'vitest';
import { corrections, headline, hiddenByMonth, stockoutByHour, stockoutStudyFaqs, studyCitation } from './stockoutStudy';

describe('stockout study figures', () => {
  it('covers every trading hour from 06:00 to 21:00 once', () => {
    expect(stockoutByHour.map(([h]) => h)).toEqual(Array.from({ length: 16 }, (_, i) => i + 6));
  });

  it('lists consecutive months from June 2023 to June 2025', () => {
    expect(hiddenByMonth).toHaveLength(25);
    expect(hiddenByMonth[0][0]).toBe('2023-06');
    expect(hiddenByMonth[hiddenByMonth.length - 1][0]).toBe('2025-06');
  });

  it('keeps the headline range ordered and inside the monthly range', () => {
    expect(headline.hiddenDemandLow).toBeLessThan(headline.hiddenDemandHigh);
    const monthly = hiddenByMonth.map(([, v]) => v);
    expect(Math.min(...monthly)).toBeLessThan(headline.hiddenDemandLow);
    expect(Math.max(...monthly)).toBeGreaterThan(headline.hiddenDemandLow);
  });

  it('starts the corrections table at no correction', () => {
    expect(corrections[0]).toMatchObject({ realPattern: 0, sellOut: 0 });
  });

  it('uses no em dashes in visible copy', () => {
    const copy = [studyCitation, ...stockoutStudyFaqs.flatMap((f) => [f.question, f.answer]), ...corrections.map((c) => c.how)];
    for (const text of copy) expect(text).not.toContain('—');
  });
});
