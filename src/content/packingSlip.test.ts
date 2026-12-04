import { describe, expect, it } from 'vitest';
import { calculatePackingSlip, packingSlipFaqs, packingSlipFields } from './packingSlip';

describe('calculatePackingSlip', () => {
  it('works out backorders and totals for a partial shipment', () => {
    const t = calculatePackingSlip([
      { sku: 'A', description: '', ordered: 12, shipped: 12 },
      { sku: 'B', description: '', ordered: 6, shipped: 4 },
    ]);
    expect(t.backordered).toEqual([0, 2]);
    expect(t.totalOrdered).toBe(18);
    expect(t.totalShipped).toBe(16);
    expect(t.totalBackordered).toBe(2);
    expect(t.partial).toBe(true);
  });

  it('never shows a negative backorder when more ships than was ordered', () => {
    const t = calculatePackingSlip([{ sku: 'A', description: '', ordered: 2, shipped: 3 }]);
    expect(t.backordered).toEqual([0]);
    expect(t.partial).toBe(false);
  });

  it('treats blank and negative quantities as zero', () => {
    const t = calculatePackingSlip([{ sku: '', description: '', ordered: Number.NaN, shipped: -4 }]);
    expect(t.backordered).toEqual([0]);
    expect(t.totalOrdered).toBe(0);
    expect(t.totalShipped).toBe(0);
  });
});

describe('packing slip page copy', () => {
  it('uses no em dashes', () => {
    for (const f of packingSlipFaqs) expect(`${f.question} ${f.answer}`).not.toContain('—');
    for (const f of packingSlipFields) expect(`${f.name} ${f.why}`).not.toContain('—');
  });
});
