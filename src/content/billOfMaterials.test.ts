import { describe, expect, it } from 'vitest';
import { bomFaqs, bomFields, calculateBom, type BomLine } from './billOfMaterials';

const line = (patch: Partial<BomLine>): BomLine => ({ sku: '', description: '', quantityPer: 1, unit: 'each', unitCost: 0, scrapPct: 0, onHand: Number.NaN, ...patch });

// The page's example candle (illustrative numbers).
const candle: BomLine[] = [
  line({ sku: 'WAX-SOY', quantityPer: 0.5, unit: 'lb', unitCost: 2.1, scrapPct: 3, onHand: 240 }),
  line({ sku: 'WICK-8', quantityPer: 1, unitCost: 0.08, scrapPct: 2, onHand: 600 }),
  line({ sku: 'JAR-8', quantityPer: 1, unitCost: 1.15, scrapPct: 1, onHand: 480 }),
  line({ sku: 'OIL-LAV', quantityPer: 0.8, unit: 'oz', unitCost: 0.45, scrapPct: 2, onHand: 450 }),
  line({ sku: 'LID-8', quantityPer: 1, unitCost: 0.3, scrapPct: 0, onHand: 600 }),
  line({ sku: 'LBL-8', quantityPer: 1, unitCost: 0.12, scrapPct: 5, onHand: 550 }),
];

describe('calculateBom', () => {
  it('costs the example candle per unit and for the build', () => {
    const r = calculateBom(candle, 500, 1.5);
    expect(r.lines[0].quantityPerWithScrap).toBeCloseTo(0.515);
    expect(r.lines[0].costPerFinishedUnit).toBeCloseTo(1.0815);
    expect(r.materialCostPerUnit).toBeCloseTo(3.1178);
    expect(r.totalCostPerUnit).toBeCloseTo(4.6178);
    expect(r.totalCostForBuild).toBeCloseTo(2308.9);
  });

  it('finds shortfalls and the component that limits the build', () => {
    const r = calculateBom(candle, 500, 0);
    expect(r.lines[0].requiredForBuild).toBeCloseTo(257.5);
    expect(r.lines[0].shortfall).toBeCloseTo(17.5);
    expect(r.lines[2].shortfall).toBeCloseTo(25);
    expect(r.lines[1].shortfall).toBe(0);
    expect(r.maxBuildable).toBe(466);
    expect(r.limitingLine).toBe(0);
  });

  it('matches the scrap example in the FAQ', () => {
    const r = calculateBom([line({ quantityPer: 1, scrapPct: 5 })], 100, 0);
    expect(r.lines[0].requiredForBuild).toBeCloseTo(105);
  });

  it('floors buildable units without float noise', () => {
    const r = calculateBom([line({ quantityPer: 0.1, onHand: 0.3 })], 1, 0);
    expect(r.maxBuildable).toBe(3);
  });

  it('leaves the build check empty until every counted line has stock on hand', () => {
    const partial = calculateBom([line({ onHand: 10 }), line({ onHand: Number.NaN })], 5, 0);
    expect(partial.maxBuildable).toBeNull();
    expect(partial.lines[1].shortfall).toBeNull();
    const ignoresEmpty = calculateBom([line({ onHand: 10 }), line({ quantityPer: Number.NaN })], 5, 0);
    expect(ignoresEmpty.maxBuildable).toBe(10);
  });

  it('treats blank and negative numbers as zero', () => {
    const r = calculateBom([line({ quantityPer: Number.NaN, unitCost: -4, scrapPct: Number.NaN })], Number.NaN, -1);
    expect(r.totalCostForBuild).toBe(0);
    expect(r.totalCostPerUnit).toBe(0);
    expect(Number.isNaN(r.materialCostPerUnit)).toBe(false);
  });
});

describe('BOM page copy', () => {
  it('uses no em dashes', () => {
    for (const faq of bomFaqs) expect(`${faq.question} ${faq.answer}`).not.toContain('—');
    for (const field of bomFields) expect(`${field.name} ${field.why}`).not.toContain('—');
  });
});
