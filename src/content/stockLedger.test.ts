import { describe, expect, it } from 'vitest';
import { buildLedger, ledgerCsv, type LedgerEntry } from './stockLedger';

const entries: LedgerEntry[] = [
  { date: '2026-12-01', reference: 'PO-1041', kind: 'in', quantity: 100, unitCost: 6 },
  { date: '2026-12-04', reference: 'SO-2210', kind: 'out', quantity: 80, unitCost: 0 },
  { date: '2026-12-09', reference: 'PO-1052', kind: 'in', quantity: 60, unitCost: 7 },
];

describe('buildLedger', () => {
  it('keeps a running balance at weighted average cost', () => {
    const rows = buildLedger(50, 5, entries)!;
    // 50 @ 5 + 100 @ 6 = 150 units, $850, avg 5.67
    expect(rows[0]).toMatchObject({ balanceQty: 150, balanceValue: 850, averageCost: 5.67 });
    // 80 out at 5.666..: value 453.33, leaves 70 units worth 396.67
    expect(rows[1]).toMatchObject({ movedCost: 5.67, value: 453.33, balanceQty: 70, balanceValue: 396.67, averageCost: 5.67 });
    // + 60 @ 7 = 130 units, 816.67
    expect(rows[2]).toMatchObject({ balanceQty: 130, balanceValue: 816.67, averageCost: 6.28 });
  });

  it('zeroes the value when the balance reaches zero', () => {
    const rows = buildLedger(10, 3, [{ date: '', reference: 'x', kind: 'out', quantity: 10, unitCost: 0 }])!;
    expect(rows[0]).toMatchObject({ balanceQty: 0, balanceValue: 0, averageCost: 0 });
  });

  it('rejects issues above the balance and invalid numbers', () => {
    expect(buildLedger(10, 3, [{ date: '', reference: 'x', kind: 'out', quantity: 11, unitCost: 0 }])).toBeNull();
    expect(buildLedger(-1, 3, [])).toBeNull();
    expect(buildLedger(10, 3, [{ date: '', reference: 'x', kind: 'in', quantity: 5, unitCost: Number.NaN }])).toBeNull();
    expect(buildLedger(10, 3, [{ date: '', reference: 'x', kind: 'in', quantity: 0, unitCost: 1 }])).toBeNull();
  });

  it('writes a CSV with an opening row and quotes commas', () => {
    const rows = buildLedger(50, 5, [{ ...entries[0], reference: 'PO-1041, partial' }])!;
    const csv = ledgerCsv(50, 5, rows).split('\n');
    expect(csv[0]).toBe('Date,Reference,In,Out,Unit cost,Value,Balance qty,Average cost,Balance value');
    expect(csv[1]).toBe(',Opening balance,,,,,50,5,250');
    expect(csv[2]).toBe('2026-12-01,"PO-1041, partial",100,,6,600,150,5.67,850');
  });
});
