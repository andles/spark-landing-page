// Shared money math for the template builders. Every value is typed in by the
// visitor, so blank, negative or non-numeric input counts as zero rather than
// showing NaN in a half-filled form.

/** A positive finite number, or 0. */
export const amount = (value: number | undefined) => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0);

/** Rounded to cents. */
export const cents = (value: number) => Math.round(value * 100) / 100;

/** A percent between 0 and 100. */
export const percent = (value: number | undefined) => Math.min(amount(value), 100);

/** quantity × unit price less a percent discount, rounded to cents. */
export function discountedLineTotal(quantity: number, unitPrice: number, discountPct: number): number {
  return cents(amount(quantity) * amount(unitPrice) * (1 - percent(discountPct) / 100));
}

export interface DocumentLine {
  quantity: number;
  unitPrice: number;
  /** Percent off the line; blank means none. */
  discountPct?: number;
}

export interface DocumentTotals {
  /** Each line's amount after its discount, rounded to cents. Same order as the lines. */
  lineTotals: number[];
  /** What the lines come to before discounts. */
  listTotal: number;
  /** Total of the line discounts. */
  discount: number;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
}

/**
 * Totals a priced document (quote, sales order, invoice): discounted lines,
 * then tax on the subtotal, then shipping, each rounded to cents.
 */
export function documentTotals(lines: readonly DocumentLine[], taxRatePct: number, shipping: number): DocumentTotals {
  const lineTotals = lines.map((line) => discountedLineTotal(line.quantity, line.unitPrice, line.discountPct ?? 0));
  const listTotal = cents(lines.reduce((sum, line) => sum + cents(amount(line.quantity) * amount(line.unitPrice)), 0));
  const subtotal = cents(lineTotals.reduce((sum, value) => sum + value, 0));
  const tax = cents(subtotal * (percent(taxRatePct) / 100));
  const ship = cents(amount(shipping));
  return { lineTotals, listTotal, discount: cents(listTotal - subtotal), subtotal, tax, shipping: ship, total: cents(subtotal + tax + ship) };
}

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * A calendar day plus a number of days, as a bare YYYY-MM-DD (a quote's
 * valid-until day, an invoice's due date). Pure calendar arithmetic, never
 * through a time zone, so every browser gives the same day. Returns '' for a
 * missing or invalid day.
 */
export function addCalendarDays(isoDay: string, days: number): string {
  const match = ISO_DAY.exec(isoDay);
  if (!match) return '';
  const [year, month, day] = match.slice(1).map(Number);
  const start = new Date(Date.UTC(year, month - 1, day));
  if (start.getUTCFullYear() !== year || start.getUTCMonth() !== month - 1 || start.getUTCDate() !== day) return '';
  start.setUTCDate(start.getUTCDate() + Math.floor(amount(days)));
  return start.toISOString().slice(0, 10);
}
