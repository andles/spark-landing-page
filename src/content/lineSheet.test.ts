import { describe, expect, it } from 'vitest';
import { summarizeLineSheet } from './lineSheet';

describe('summarizeLineSheet', () => {
  it('works out retail margin, keystone and the order against case packs and the minimum', () => {
    const order = summarizeLineSheet(
      [
        { wholesale: 12, retail: 28, casePack: 6, orderQty: 12 },
        { wholesale: 9, retail: 16, casePack: 4, orderQty: 6 },
      ],
      250,
    );
    expect(order.rows[0]).toEqual({ retailMarginPct: 57.1, markupMultiple: 2.33, keystone: true, fullCases: true, lineTotal: 144 });
    expect(order.rows[1]).toEqual({ retailMarginPct: 43.8, markupMultiple: 1.78, keystone: false, fullCases: false, lineTotal: 54 });
    expect(order.units).toBe(18);
    expect(order.orderTotal).toBe(198);
    expect(order.shortOfMinimum).toBe(52);
    expect(order.brokenCases).toBe(1);
  });

  it('counts exactly twice wholesale as keystone', () => {
    expect(summarizeLineSheet([{ wholesale: 10, retail: 20, casePack: 0, orderQty: 0 }], 0).rows[0].keystone).toBe(true);
  });

  it('shows no margin without both prices and no shortfall without an order or a minimum', () => {
    const order = summarizeLineSheet([{ wholesale: 10, retail: Number.NaN, casePack: 6, orderQty: 0 }], 300);
    expect(order.rows[0].retailMarginPct).toBeNull();
    expect(order.rows[0].markupMultiple).toBeNull();
    expect(order.rows[0].keystone).toBe(false);
    expect(order.rows[0].fullCases).toBe(true);
    expect(order.shortOfMinimum).toBe(0);
    expect(summarizeLineSheet([{ wholesale: 10, retail: 25, casePack: 1, orderQty: 3 }], Number.NaN).shortOfMinimum).toBe(0);
  });
});
