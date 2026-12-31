import { describe, expect, it } from 'vitest';
import { invoiceBalance, invoiceDueDate, paymentTerms } from './invoiceTemplate';

describe('invoiceBalance', () => {
  it('takes deposits and payments off the total', () => {
    expect(invoiceBalance(310.12, 100)).toEqual({ paid: 100, balanceDue: 210.12, overpaid: 0 });
  });

  it('never shows a negative balance and reports the overpayment instead', () => {
    expect(invoiceBalance(50, 80.5)).toEqual({ paid: 80.5, balanceDue: 0, overpaid: 30.5 });
  });

  it('treats blank or invalid input as nothing paid', () => {
    expect(invoiceBalance(Number.NaN, -5)).toEqual({ paid: 0, balanceDue: 0, overpaid: 0 });
    expect(invoiceBalance(12.34, Number.NaN)).toEqual({ paid: 0, balanceDue: 12.34, overpaid: 0 });
  });
});

describe('invoiceDueDate', () => {
  it('adds each term to the invoice day across month and year ends', () => {
    const due = paymentTerms.map((term) => invoiceDueDate('2026-12-31', term.days));
    expect(due).toEqual(['2026-12-31', '2027-01-07', '2027-01-15', '2027-01-30', '2027-02-14', '2027-03-01']);
  });

  it('lands on Feb 29 in a leap year', () => {
    expect(invoiceDueDate('2028-01-30', 30)).toBe('2028-02-29');
  });
});
