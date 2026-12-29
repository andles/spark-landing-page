import { describe, expect, it } from 'vitest';
import { countCodes, generateBinCodes, levelValue, MAX_CODES, toCsv, type BinLevel } from './binLocation';

const levels: BinLevel[] = [
  { prefix: '', count: 2, style: 'letters' },
  { prefix: 'R', count: 3, style: 'numbers' },
  { prefix: 'S', count: 2, style: 'numbers' },
];

describe('generateBinCodes', () => {
  it('builds every code from biggest level to smallest', () => {
    const codes = generateBinCodes(levels);
    expect(codes).toHaveLength(12);
    expect(codes?.slice(0, 3)).toEqual(['A-R01-S01', 'A-R01-S02', 'A-R02-S01']);
    expect(codes?.at(-1)).toBe('B-R03-S02');
    expect(countCodes(levels)).toBe(12);
  });

  it('pads numbers to the width of the count and rolls letters past Z', () => {
    expect(levelValue({ prefix: '', count: 120, style: 'numbers' }, 6)).toBe('007');
    expect(levelValue({ prefix: '', count: 30, style: 'letters' }, 26)).toBe('AA');
  });

  it('caps the list and rejects empty levels', () => {
    expect(generateBinCodes([{ prefix: '', count: 100, style: 'numbers' }, { prefix: '', count: 100, style: 'numbers' }])).toHaveLength(MAX_CODES);
    expect(generateBinCodes([{ prefix: 'A', count: 0, style: 'numbers' }])).toBeNull();
    expect(generateBinCodes([])).toBeNull();
  });

  it('writes a CSV with a column per level', () => {
    const csv = toCsv(levels, ['A-R01-S01']);
    expect(csv).toBe('Location code,Level 1,R,S\nA-R01-S01,A,R01,S01');
  });
});
