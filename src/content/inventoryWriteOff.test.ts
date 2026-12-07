import { describe, expect, it } from 'vitest';
import { calculateWriteOff } from './inventoryWriteOff';
import { calculateGrn } from './goodsReceivedNote';

describe('calculateWriteOff', () => {
  it('writes off the full cost without a selling price', () => {
    expect(calculateWriteOff({ quantity: 200, unitCost: 15, sellingPrice: Number.NaN, costToSell: Number.NaN })).toEqual({
      ok: true,
      result: { kind: 'write-off', bookValue: 3000, nrvPerUnit: 0, amount: 3000, newValue: 0 },
    });
  });

  it('writes down to net realizable value', () => {
    expect(calculateWriteOff({ quantity: 200, unitCost: 15, sellingPrice: 9, costToSell: 1 })).toEqual({
      ok: true,
      result: { kind: 'write-down', bookValue: 3000, nrvPerUnit: 8, amount: 1400, newValue: 1600 },
    });
  });

  it('writes nothing down when NRV covers cost, and writes off when selling costs eat the price', () => {
    expect(calculateWriteOff({ quantity: 10, unitCost: 15, sellingPrice: 20, costToSell: 2 })).toMatchObject({ ok: true, result: { kind: 'none', amount: 0, newValue: 150 } });
    expect(calculateWriteOff({ quantity: 10, unitCost: 15, sellingPrice: 3, costToSell: 4 })).toMatchObject({ ok: true, result: { kind: 'write-off', nrvPerUnit: 0, amount: 150, newValue: 0 } });
  });

  it('needs a quantity and a cost', () => {
    expect(calculateWriteOff({ quantity: 0, unitCost: 15, sellingPrice: Number.NaN, costToSell: Number.NaN })).toEqual({ ok: false, reason: 'missing' });
    expect(calculateWriteOff({ quantity: 5, unitCost: Number.NaN, sellingPrice: Number.NaN, costToSell: Number.NaN })).toEqual({ ok: false, reason: 'missing' });
  });
});

describe('calculateGrn', () => {
  it('works out accepted units and short or over lines', () => {
    const totals = calculateGrn([
      { sku: 'MUG-12', description: '', ordered: 48, received: 48, rejected: 2 },
      { sku: 'CAR-1L', description: '', ordered: 24, received: 20, rejected: 0 },
      { sku: 'LID-S', description: '', ordered: 10, received: 12, rejected: 0 },
    ]);
    expect(totals).toEqual({ accepted: [46, 20, 12], variance: [0, -4, 2], totalOrdered: 82, totalReceived: 80, totalRejected: 2, totalAccepted: 78, shortLines: 1, overLines: 1 });
  });

  it('never rejects more than was received and treats blanks as zero', () => {
    const totals = calculateGrn([{ sku: '', description: '', ordered: Number.NaN, received: 3, rejected: 5 }]);
    expect(totals.accepted).toEqual([0]);
    expect(totals.totalRejected).toBe(3);
    expect(totals.variance).toEqual([3]);
  });
});
