import { describe, expect, it } from 'vitest';
import { checkDigit, encodeBarcode } from './upcBarcode';

describe('checkDigit', () => {
  it('matches known GS1 numbers', () => {
    expect(checkDigit('03600029145')).toBe(2);
    expect(checkDigit('400638133393')).toBe(1);
    expect(checkDigit('01234567890')).toBe(5);
  });
});

describe('encodeBarcode', () => {
  it('encodes UPC-A 036000291452 to the known 95-module pattern', () => {
    const r = encodeBarcode('03600029145', 'upc-a');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.digits).toBe('036000291452');
    expect(r.modules).toHaveLength(95);
    expect(r.modules).toBe('10100011010111101010111100011010001101000110101010110110011101001100110101110010011101101100101');
  });

  it('encodes EAN-13 with first-digit parity', () => {
    const r = encodeBarcode('4006381333931', 'ean-13');
    expect(r.ok && r.modules).toBe('10100011010100111010111101111010001001011001101010100001010000101000010111010010000101100110101');
  });

  it('treats a UPC-A as an EAN-13 with a leading zero', () => {
    const upc = encodeBarcode('036000291452', 'upc-a');
    const ean = encodeBarcode('0036000291452', 'ean-13');
    expect(upc.ok && ean.ok && upc.modules === ean.modules).toBe(true);
  });

  it('rejects a wrong check digit and says which one is right', () => {
    expect(encodeBarcode('036000291453', 'upc-a')).toEqual({ ok: false, reason: 'bad-check-digit', expected: 2 });
  });

  it('rejects letters and wrong lengths, ignoring spaces and dashes', () => {
    expect(encodeBarcode('ABC', 'upc-a')).toEqual({ ok: false, reason: 'not-digits' });
    expect(encodeBarcode('12345', 'upc-a')).toEqual({ ok: false, reason: 'wrong-length' });
    expect(encodeBarcode('0 36000-29145', 'upc-a').ok).toBe(true);
  });
});
