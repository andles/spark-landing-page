import { describe, expect, it } from 'vitest';
import { calculateWholesale } from './wholesalePrice';

const base = { unitCost: 10, yourMarginPct: 50, retailPrice: 40, retailerMarginPct: 50 };

describe('calculateWholesale', () => {
  it('prices forward from cost with keystone retail', () => {
    const r = calculateWholesale({ ...base, mode: 'cost' });
    expect(r?.wholesalePrice).toBe(20);
    expect(r?.retailPrice).toBe(40);
    expect(r?.yourProfit).toBe(10);
    expect(r?.yourMarkupPct).toBe(100);
    expect(r?.retailerMarkupPct).toBe(100);
  });

  it('divides cost by one minus the margin, not multiplies', () => {
    const r = calculateWholesale({ ...base, mode: 'cost', yourMarginPct: 40, retailerMarginPct: 40 });
    expect(r?.wholesalePrice).toBe(16.67);
    expect(r?.retailPrice).toBe(27.78);
    expect(r?.yourMarginPct).toBeCloseTo(40);
  });

  it('works backward from a retail price', () => {
    const r = calculateWholesale({ ...base, mode: 'retail', retailPrice: 30 });
    expect(r?.wholesalePrice).toBe(15);
    expect(r?.yourProfit).toBe(5);
    expect(r?.yourMarginPct).toBeCloseTo(33.333, 3);
  });

  it('shows a loss when the retail price leaves nothing over cost', () => {
    const r = calculateWholesale({ ...base, mode: 'retail', retailPrice: 16 });
    expect(r?.wholesalePrice).toBe(8);
    expect(r?.yourProfit).toBe(-2);
  });

  it('rejects inputs that cannot describe a price', () => {
    expect(calculateWholesale({ ...base, mode: 'cost', yourMarginPct: 100 })).toBeNull();
    expect(calculateWholesale({ ...base, mode: 'cost', unitCost: 0 })).toBeNull();
    expect(calculateWholesale({ ...base, mode: 'cost', retailerMarginPct: -1 })).toBeNull();
    expect(calculateWholesale({ ...base, mode: 'retail', retailPrice: 0 })).toBeNull();
    expect(calculateWholesale({ ...base, mode: 'retail', unitCost: Number.NaN })).toBeNull();
  });
});
