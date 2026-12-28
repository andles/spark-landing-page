import { describe, expect, it } from 'vitest';
import { summarizeTransfer } from './transferOrder';

const lines = [
  { sku: 'MUG-12', description: 'Ceramic mug', quantity: 48, unitCost: 2.35 },
  { sku: 'CAR-1L', description: 'Glass carafe', quantity: 12, unitCost: 7.1 },
];

describe('summarizeTransfer', () => {
  it('adds up lines, units and value in transit', () => {
    expect(summarizeTransfer(lines, 'Main warehouse', 'Store 2')).toEqual({ lineCount: 2, units: 60, lineValues: [112.8, 85.2], value: 198, sameLocation: false });
  });

  it('treats blank or negative values as zero and leaves cost optional', () => {
    const s = summarizeTransfer([{ sku: 'A', description: '', quantity: Number.NaN, unitCost: 5 }, { sku: 'B', description: '', quantity: 10, unitCost: Number.NaN }, { sku: 'C', description: '', quantity: -3, unitCost: 1 }], '', '');
    expect(s).toEqual({ lineCount: 1, units: 10, lineValues: [0, 0, 0], value: 0, sameLocation: false });
  });

  it('flags the same location at both ends, ignoring case and spacing', () => {
    expect(summarizeTransfer(lines, 'Main  Warehouse ', 'main warehouse').sameLocation).toBe(true);
    expect(summarizeTransfer(lines, '', '').sameLocation).toBe(false);
  });

  it('rounds the value to cents', () => {
    expect(summarizeTransfer([{ sku: 'A', description: '', quantity: 3, unitCost: 0.335 }], 'A', 'B').value).toBe(1.01);
  });
});
