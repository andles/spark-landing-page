import { describe, expect, it } from 'vitest';
import { priceList, priceListCsv } from './priceList';

const lines = [
  { sku: 'TEE-BLK-M', description: 'Tee, black, M', unit: 'each', listPrice: 18 },
  { sku: 'MUG-12', description: 'Mug, 12 oz', unit: 'case of 6', listPrice: 42.5 },
  { sku: 'BAD', description: '', unit: '', listPrice: Number.NaN },
];

describe('priceList', () => {
  it('applies the customer discount, then the break discount', () => {
    const rows = priceList(lines, 30, 5)!;
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ netPrice: 12.6, breakPrice: 11.97 });
    expect(rows[1]).toMatchObject({ netPrice: 29.75, breakPrice: 28.26 });
  });

  it('treats blank percents as zero and rejects out-of-range ones', () => {
    expect(priceList(lines, Number.NaN, Number.NaN)![0]).toMatchObject({ netPrice: 18, breakPrice: 18 });
    expect(priceList(lines, 100, 0)).toBeNull();
    expect(priceList(lines, 0, -1)).toBeNull();
  });

  it('writes a CSV with the break quantity in the heading', () => {
    const csv = priceListCsv(priceList([{ sku: 'A', description: 'Tee, black', unit: 'each', listPrice: 10 }], 10, 0)!, 100).split('\n');
    expect(csv[0]).toBe('SKU,Description,Unit,List price,Your price,Price at 100+');
    expect(csv[1]).toBe('A,"Tee, black",each,10,9,9');
  });
});
