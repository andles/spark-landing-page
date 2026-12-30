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
