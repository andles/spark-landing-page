import { describe, expect, it } from 'vitest';
import { calculateCommercialInvoice, hsCodeLooksValid, incoterms } from './commercialInvoice';

describe('calculateCommercialInvoice', () => {
  it('totals goods, charges and weight', () => {
    const totals = calculateCommercialInvoice(
      [
        { quantity: 120, unitValue: 4.25, unitWeight: 0.35 },
        { quantity: 40, unitValue: 12.5, unitWeight: 1.2 },
      ],
      { freight: 180, insurance: 12.5, other: 0 },
    );
    expect(totals).toEqual({ lineValues: [510, 500], lineWeights: [42, 48], goodsValue: 1010, charges: 192.5, invoiceTotal: 1202.5, totalWeight: 90, units: 160 });
  });

  it('counts blank or invalid input as zero', () => {
    const totals = calculateCommercialInvoice([{ quantity: Number.NaN, unitValue: 3, unitWeight: -1 }, { quantity: 3, unitValue: 0.335, unitWeight: 0.333 }], { freight: Number.NaN, insurance: -4, other: 2 });
    expect(totals.lineValues).toEqual([0, 1.01]);
    expect(totals.lineWeights).toEqual([0, 1]);
    expect(totals.invoiceTotal).toBe(3.01);
    expect(totals.units).toBe(3);
  });
});

describe('hsCodeLooksValid', () => {
  it('accepts 6 to 10 digits with or without dots', () => {
    expect(hsCodeLooksValid('6109.10')).toBe(true);
    expect(hsCodeLooksValid('6109.10.0012')).toBe(true);
    expect(hsCodeLooksValid('610910')).toBe(true);
  });

  it('rejects codes that are too short, too long or not numeric', () => {
    expect(hsCodeLooksValid('6109')).toBe(false);
    expect(hsCodeLooksValid('61091000121')).toBe(false);
    expect(hsCodeLooksValid('61AB10')).toBe(false);
    expect(hsCodeLooksValid('')).toBe(false);
  });
});

describe('incoterms', () => {
  it('lists the eleven Incoterms 2020 rules once each', () => {
    expect(new Set(incoterms.map((term) => term.code)).size).toBe(11);
  });
});
