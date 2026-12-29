import { describe, expect, it } from 'vitest';
import { scoreVendors } from './vendorScorecard';

const vendors = [
  { name: 'North Supply', onTimePct: 96, qualityPct: 99, leadTimeDays: 14, unitPrice: 4.2 },
  { name: 'Bay Traders', onTimePct: 82, qualityPct: 97, leadTimeDays: 7, unitPrice: 3.9 },
];

describe('scoreVendors', () => {
  it('weights the four scores and ranks the vendors', () => {
    const s = scoreVendors(vendors)!;
    // North: lead 7/14 = 50, price 3.9/4.2 = 92.86
    expect(s[0]).toMatchObject({ leadTimeScore: 50, priceScore: 92.9 });
    // (96*35 + 99*30 + 50*20 + 92.857*15) / 100 = 87.26
    expect(s[0].total).toBe(87.2);
    // Bay: (82*35 + 97*30 + 100*20 + 100*15) / 100 = 92.8
    expect(s[1].total).toBe(92.8);
    expect(s[1].rank).toBe(1);
    expect(s[0].rank).toBe(2);
  });

  it('accepts custom weights that do not sum to 100', () => {
    const s = scoreVendors(vendors, { onTime: 1, quality: 0, leadTime: 0, price: 0 })!;
    expect(s[0].total).toBe(96);
  });

  it('rejects bad inputs', () => {
    expect(scoreVendors([])).toBeNull();
    expect(scoreVendors([{ ...vendors[0], onTimePct: 101 }])).toBeNull();
    expect(scoreVendors([{ ...vendors[0], leadTimeDays: 0 }])).toBeNull();
    expect(scoreVendors(vendors, { onTime: 0, quality: 0, leadTime: 0, price: 0 })).toBeNull();
  });
});
