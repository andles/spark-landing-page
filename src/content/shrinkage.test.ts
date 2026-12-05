import { describe, expect, it } from 'vitest';
import { calculateShrinkage, shrinkageCauses, shrinkageFaqs, type ShrinkageInput } from './shrinkage';

const example: ShrinkageInput = { bookValue: 120000, countedValue: 116400, netSales: 240000, grossMarginPct: 40 };

describe('calculateShrinkage', () => {
  it('matches the worked example in the FAQ', () => {
    const out = calculateShrinkage(example);
    if (!out.ok) throw new Error('expected ok');
    expect(out.result.shrinkage).toBeCloseTo(3600);
    expect(out.result.pctOfInventory).toBeCloseTo(3);
    expect(out.result.pctOfSales).toBeCloseTo(1.5);
    expect(out.result.salesToRecover).toBeCloseTo(9000);
  });

  it('leaves optional figures empty when sales or margin are blank', () => {
    const out = calculateShrinkage({ ...example, netSales: Number.NaN, grossMarginPct: Number.NaN });
    if (!out.ok) throw new Error('expected ok');
    expect(out.result.pctOfSales).toBeNull();
    expect(out.result.salesToRecover).toBeNull();
  });

  it('reports a count overage as negative shrinkage with nothing to recover', () => {
    const out = calculateShrinkage({ ...example, countedValue: 121000 });
    if (!out.ok) throw new Error('expected ok');
    expect(out.result.shrinkage).toBeCloseTo(-1000);
    expect(out.result.salesToRecover).toBeNull();
  });

  it('rejects blank, negative and zero book inventory', () => {
    expect(calculateShrinkage({ ...example, countedValue: Number.NaN })).toEqual({ ok: false, reason: 'missing' });
    expect(calculateShrinkage({ ...example, bookValue: -5 })).toEqual({ ok: false, reason: 'missing' });
    expect(calculateShrinkage({ ...example, bookValue: 0 })).toEqual({ ok: false, reason: 'no-inventory' });
  });
});

describe('shrinkage page copy', () => {
  it('uses no em dashes', () => {
    for (const f of shrinkageFaqs) expect(`${f.question} ${f.answer}`).not.toContain('—');
    for (const c of shrinkageCauses) expect(`${c.name} ${c.why}`).not.toContain('—');
  });
});
