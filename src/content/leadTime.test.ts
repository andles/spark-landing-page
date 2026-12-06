import { describe, expect, it } from 'vitest';
import { addDays, calculateLeadTime, summarizeLeadTimes } from './leadTime';

const base = { processingDays: 2, productionDays: 10, transitDays: 6, receivingDays: 2, dailySales: 15, orderDate: '2026-12-05' };

describe('calculateLeadTime', () => {
  it('adds the stages, lead time demand and arrival date', () => {
    const outcome = calculateLeadTime(base);
    expect(outcome).toEqual({ ok: true, result: { totalDays: 20, leadTimeDemand: 300, arrivalDate: '2026-12-25' } });
  });

  it('treats blank stages as zero and leaves optional results null', () => {
    const outcome = calculateLeadTime({ ...base, processingDays: Number.NaN, receivingDays: Number.NaN, dailySales: Number.NaN, orderDate: '' });
    expect(outcome).toEqual({ ok: true, result: { totalDays: 16, leadTimeDemand: null, arrivalDate: null } });
  });

  it('rejects negative stages and an all-blank form', () => {
    expect(calculateLeadTime({ ...base, transitDays: -1 })).toEqual({ ok: false, reason: 'negative' });
    expect(calculateLeadTime({ ...base, processingDays: 0, productionDays: Number.NaN, transitDays: 0, receivingDays: Number.NaN })).toEqual({ ok: false, reason: 'missing' });
  });
});

describe('addDays', () => {
  it('crosses month, year and leap-day boundaries without shifting the day', () => {
    expect(addDays('2026-12-25', 7)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
    expect(addDays('2026-03-07', 1)).toBe('2026-03-08');
    expect(addDays('2026-11-01', 0)).toBe('2026-11-01');
  });

  it('returns null for an invalid date', () => {
    expect(addDays('2026-02-30', 3)).toBeNull();
    expect(addDays('12/05/2026', 3)).toBeNull();
  });
});

describe('summarizeLeadTimes', () => {
  it('returns average, range and sample standard deviation', () => {
    const summary = summarizeLeadTimes([18, 20, 22, Number.NaN, 24, 16]);
    expect(summary).not.toBeNull();
    expect(summary!.count).toBe(5);
    expect(summary!.average).toBe(20);
    expect(summary!.shortest).toBe(16);
    expect(summary!.longest).toBe(24);
    expect(summary!.stdDev).toBeCloseTo(Math.sqrt(10), 6);
  });

  it('has no spread for one order and nothing for none', () => {
    expect(summarizeLeadTimes([12])).toEqual({ count: 1, average: 12, shortest: 12, longest: 12, stdDev: null });
    expect(summarizeLeadTimes([Number.NaN, -3])).toBeNull();
  });
});
