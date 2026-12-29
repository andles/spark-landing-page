import { describe, expect, it } from 'vitest';
import { comparePerpetualPeriodic } from './perpetualPeriodic';

describe('comparePerpetualPeriodic', () => {
  it('separates shrinkage in perpetual and folds it into COGS in periodic', () => {
    const r = comparePerpetualPeriodic({ beginningUnits: 200, purchasedUnits: 500, soldUnits: 520, countedUnits: 170, unitCost: 8 });
    expect(r?.availableUnits).toBe(700);
    expect(r?.perpetual.bookUnits).toBe(180);
    expect(r?.perpetual.cogs).toBe(4160);
    expect(r?.perpetual.shrinkUnits).toBe(10);
    expect(r?.perpetual.shrinkCost).toBe(80);
    expect(r?.periodic.impliedUnitsOut).toBe(530);
    expect(r?.periodic.cogs).toBe(4240);
    expect(r?.periodic.cogs).toBe((r?.perpetual.cogs ?? 0) + (r?.perpetual.shrinkCost ?? 0));
    expect(r?.periodic.endingInventory).toBe(r?.perpetual.endingInventory);
  });

  it('agrees when the count matches the books', () => {
    const r = comparePerpetualPeriodic({ beginningUnits: 50, purchasedUnits: 50, soldUnits: 60, countedUnits: 40, unitCost: 2.5 });
    expect(r?.perpetual.shrinkUnits).toBe(0);
    expect(r?.periodic.cogs).toBe(r?.perpetual.cogs);
  });

  it('reports an overage as negative shrinkage', () => {
    const r = comparePerpetualPeriodic({ beginningUnits: 10, purchasedUnits: 10, soldUnits: 15, countedUnits: 7, unitCost: 1 });
    expect(r?.perpetual.shrinkUnits).toBe(-2);
  });

  it('rejects impossible periods', () => {
    expect(comparePerpetualPeriodic({ beginningUnits: 10, purchasedUnits: 0, soldUnits: 11, countedUnits: 0, unitCost: 1 })).toBeNull();
    expect(comparePerpetualPeriodic({ beginningUnits: 10, purchasedUnits: 0, soldUnits: 1, countedUnits: 11, unitCost: 1 })).toBeNull();
    expect(comparePerpetualPeriodic({ beginningUnits: -1, purchasedUnits: 0, soldUnits: 0, countedUnits: 0, unitCost: 1 })).toBeNull();
    expect(comparePerpetualPeriodic({ beginningUnits: 1, purchasedUnits: 0, soldUnits: 0, countedUnits: 0, unitCost: Number.NaN })).toBeNull();
  });
});
