import { describe, expect, it } from 'vitest';
import { calculateMarkup, marginToMarkup, markupTable, markupToMargin } from './markup';

describe('calculateMarkup', () => {
  it('prices from cost and markup', () => {
    const result = calculateMarkup({ cost: 20, mode: 'markup', value: 50 });
    expect(result?.price).toBe(30);
    expect(result?.profit).toBe(10);
    expect(result?.markupPct).toBe(50);
    expect(result?.marginPct).toBeCloseTo(33.333, 3);
  });

  it('finds markup and margin from cost and price', () => {
    const result = calculateMarkup({ cost: 40, mode: 'price', value: 52 });
    expect(result?.profit).toBe(12);
    expect(result?.markupPct).toBeCloseTo(30);
    expect(result?.marginPct).toBeCloseTo(23.077, 3);
  });

  it('prices to a target margin by dividing cost by 1 minus the margin', () => {
    const result = calculateMarkup({ cost: 30, mode: 'margin', value: 40 });
    expect(result?.price).toBeCloseTo(50);
    expect(result?.markupPct).toBeCloseTo(66.667, 3);
  });

  it('reports a loss when the price is below cost', () => {
    const result = calculateMarkup({ cost: 10, mode: 'price', value: 8 });
    expect(result?.profit).toBe(-2);
    expect(result?.markupPct).toBe(-20);
    expect(result?.marginPct).toBe(-25);
  });

  it('returns null for inputs that cannot describe a price', () => {
    expect(calculateMarkup({ cost: 0, mode: 'markup', value: 50 })).toBeNull();
    expect(calculateMarkup({ cost: Number.NaN, mode: 'markup', value: 50 })).toBeNull();
    expect(calculateMarkup({ cost: 10, mode: 'markup', value: -5 })).toBeNull();
    expect(calculateMarkup({ cost: 10, mode: 'price', value: 0 })).toBeNull();
    expect(calculateMarkup({ cost: 10, mode: 'margin', value: 100 })).toBeNull();
    expect(calculateMarkup({ cost: 10, mode: 'margin', value: Number.NaN })).toBeNull();
  });
});

describe('markup and margin conversion', () => {
  it('round-trips between markup and margin', () => {
    expect(markupToMargin(25)).toBe(20);
    expect(markupToMargin(100)).toBe(50);
    expect(marginToMarkup(20)).toBe(25);
    expect(marginToMarkup(markupToMargin(60))).toBeCloseTo(60);
  });

  it('builds the table from the same formula', () => {
    const keystone = markupTable.find((row) => row.markupPct === 100);
    expect(keystone?.marginPct).toBe(50);
    expect(keystone?.multiplier).toBe(2);
  });
});
