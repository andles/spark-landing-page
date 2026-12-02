import { describe, expect, it } from 'vitest';
import { calculateLandedCost } from './landedCost';

const charges = { freight: 900, insurance: 60, dutyRatePct: 5, other: 240 };

describe('calculateLandedCost', () => {
  it('matches the single-product example in the FAQ', () => {
    const out = calculateLandedCost([{ name: 'A', quantity: 1000, unitCost: 8 }], charges, 'value');
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.result.duty).toBeCloseTo(400);
    expect(out.result.landedTotal).toBeCloseTo(9600);
    expect(out.result.lines[0].landedUnitCost).toBeCloseTo(9.6);
    expect(out.result.upliftPct).toBeCloseTo(20);
  });

  it('allocates shipment charges by value', () => {
    const out = calculateLandedCost(
      [
        { name: 'A', quantity: 100, unitCost: 30 },
        { name: 'B', quantity: 100, unitCost: 10 },
      ],
      { freight: 400, insurance: 0, dutyRatePct: 0, other: 0 },
      'value',
    );
    if (!out.ok) throw new Error('expected ok');
    expect(out.result.lines[0].allocatedCharges).toBeCloseTo(300);
    expect(out.result.lines[1].allocatedCharges).toBeCloseTo(100);
    expect(out.result.lines[0].landedUnitCost).toBeCloseTo(33);
  });

  it('allocates shipment charges by quantity', () => {
    const out = calculateLandedCost(
      [
        { name: 'A', quantity: 300, unitCost: 30 },
        { name: 'B', quantity: 100, unitCost: 10 },
      ],
      { freight: 400, insurance: 0, dutyRatePct: 0, other: 0 },
      'quantity',
    );
    if (!out.ok) throw new Error('expected ok');
    expect(out.result.lines[0].allocatedCharges).toBeCloseTo(300);
    expect(out.result.lines[1].landedUnitCost).toBeCloseTo(11);
  });

  it('charges duty on each line’s own value whatever the allocation', () => {
    const out = calculateLandedCost(
      [
        { name: 'A', quantity: 10, unitCost: 100 },
        { name: 'B', quantity: 10, unitCost: 0 },
      ],
      { freight: 0, insurance: 0, dutyRatePct: 10, other: 0 },
      'quantity',
    );
    if (!out.ok) throw new Error('expected ok');
    expect(out.result.lines[0].duty).toBeCloseTo(100);
    expect(out.result.lines[1].duty).toBe(0);
    expect(out.result.lines[1].upliftPct).toBeNull();
  });

  it('keeps every charge: line totals add up to the shipment total', () => {
    const out = calculateLandedCost(
      [
        { name: 'A', quantity: 37, unitCost: 4.1 },
        { name: 'B', quantity: 113, unitCost: 19.99 },
        { name: 'C', quantity: 5, unitCost: 250 },
      ],
      charges,
      'value',
    );
    if (!out.ok) throw new Error('expected ok');
    const sum = out.result.lines.reduce((s, l) => s + l.landedTotal, 0);
    expect(sum).toBeCloseTo(out.result.landedTotal);
  });

  it('falls back to quantity when every line has zero value', () => {
    const out = calculateLandedCost([{ name: 'A', quantity: 4, unitCost: 0 }], { freight: 20, insurance: 0, dutyRatePct: 0, other: 0 }, 'value');
    if (!out.ok) throw new Error('expected ok');
    expect(out.result.lines[0].landedUnitCost).toBeCloseTo(5);
    expect(out.result.upliftPct).toBeNull();
  });

  it('ignores empty lines and asks for units or valid inputs', () => {
    expect(calculateLandedCost([{ name: 'A', quantity: 0, unitCost: 5 }], charges, 'value')).toEqual({ ok: false, reason: 'no-units' });
    expect(calculateLandedCost([{ name: 'A', quantity: 1, unitCost: Number.NaN }], charges, 'value')).toEqual({ ok: false, reason: 'missing' });
    expect(calculateLandedCost([{ name: 'A', quantity: 1, unitCost: 5 }], { ...charges, freight: -1 }, 'value')).toEqual({ ok: false, reason: 'missing' });
  });
});
