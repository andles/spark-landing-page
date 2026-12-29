import { describe, expect, it } from 'vitest';
import { rotateStock, type Lot } from './fefo';

const lots: Lot[] = [
  { label: 'Lot A', units: 40, received: '2026-11-01', expires: '2027-03-01' },
  { label: 'Lot B', units: 60, received: '2026-11-20', expires: '2027-01-15' },
  { label: 'Lot C', units: 50, received: '2026-12-10', expires: '2027-06-01' },
];

describe('rotateStock', () => {
  it('picks earliest expiry first under FEFO and oldest receipt under FIFO', () => {
    const r = rotateStock(lots, 80, 0, '2026-12-17');
    expect(r?.fefo).toEqual([{ label: 'Lot B', units: 60 }, { label: 'Lot A', units: 20 }]);
    expect(r?.fifo).toEqual([{ label: 'Lot A', units: 40 }, { label: 'Lot B', units: 40 }]);
  });

  it('reports units still on hand at each lot\'s expiry at the daily rate', () => {
    // 2 a day: Lot B has 29 days to 2027-01-15, so 58 sell and 2 are left.
    // Lot A has 74 days: 148 total sellable, 58 used, so all 40 sell.
    const r = rotateStock(lots, 0, 2, '2026-12-17');
    expect(r?.atRisk).toEqual([{ label: 'Lot B', expires: '2027-01-15', unitsLeft: 2 }]);
  });

  it('flags everything when nothing sells', () => {
    expect(rotateStock(lots, 0, 0, '2026-12-17')?.atRisk.map((l) => l.unitsLeft)).toEqual([60, 40, 50]);
  });

  it('treats an expired lot as fully at risk', () => {
    const r = rotateStock([{ label: 'Old', units: 5, received: '2026-01-01', expires: '2026-12-01' }], 0, 10, '2026-12-17');
    expect(r?.atRisk).toEqual([{ label: 'Old', expires: '2026-12-01', unitsLeft: 5 }]);
  });

  it('rejects picks larger than stock and bad dates', () => {
    expect(rotateStock(lots, 151, 1, '2026-12-17')).toBeNull();
    expect(rotateStock(lots, 1, 1, '12/17/2026')).toBeNull();
    expect(rotateStock([{ label: 'x', units: 5, received: '', expires: '2027-01-01' }], 1, 1, '2026-12-17')).toBeNull();
  });
});
