// UPC-A and EAN-13 barcode encoding for the free barcode generator page.
// Pure functions, no dependencies: the page draws the bars as SVG in the
// visitor's browser, and nothing they type leaves it.

export type Symbology = 'upc-a' | 'ean-13';

const L_CODES = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const R_CODES = L_CODES.map((code) => [...code].map((bit) => (bit === '0' ? '1' : '0')).join(''));
const G_CODES = R_CODES.map((code) => [...code].reverse().join(''));
/** EAN-13 first digit → L/G parity of the six left-hand digits. */
const PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

export const dataLength: Record<Symbology, number> = { 'upc-a': 11, 'ean-13': 12 };

/** GS1 mod-10 check digit: weight 3 on the rightmost data digit, then 1, 3, 1... */
export function checkDigit(data: string): number {
  let sum = 0;
  for (let i = 0; i < data.length; i += 1) {
    const digit = Number(data[data.length - 1 - i]);
    sum += digit * (i % 2 === 0 ? 3 : 1);
  }
  return (10 - (sum % 10)) % 10;
}

export type BarcodeResult =
  | { ok: true; digits: string; modules: string; checkDigit: number; checkDigitWasGiven: boolean }
  | { ok: false; reason: 'not-digits' | 'wrong-length' | 'bad-check-digit'; expected?: number };

/**
 * Accepts the data digits alone (11 for UPC-A, 12 for EAN-13), and adds the
 * check digit, or the full number with its check digit, which is verified.
 * Spaces and dashes are ignored. `modules` is the bar pattern, 1 = bar.
 */
export function encodeBarcode(input: string, symbology: Symbology): BarcodeResult {
  const cleaned = input.replace(/[\s-]/g, '');
  if (!/^\d+$/.test(cleaned)) return { ok: false, reason: 'not-digits' };
  const n = dataLength[symbology];
  if (cleaned.length !== n && cleaned.length !== n + 1) return { ok: false, reason: 'wrong-length' };
  const data = cleaned.slice(0, n);
  const check = checkDigit(data);
  const given = cleaned.length === n + 1;
  if (given && Number(cleaned[n]) !== check) return { ok: false, reason: 'bad-check-digit', expected: check };
  const digits = data + String(check);

  // UPC-A is EAN-13 with a leading zero, which gives all-L parity on the left.
  const ean = symbology === 'upc-a' ? `0${digits}` : digits;
  const parity = PARITY[Number(ean[0])];
  let modules = '101';
  for (let i = 1; i <= 6; i += 1) {
    const d = Number(ean[i]);
    modules += parity[i - 1] === 'L' ? L_CODES[d] : G_CODES[d];
  }
  modules += '01010';
  for (let i = 7; i <= 12; i += 1) modules += R_CODES[Number(ean[i])];
  modules += '101';
  return { ok: true, digits, modules, checkDigit: check, checkDigitWasGiven: given };
}

export const barcodeFaqs = [
  {
    question: 'How do I make a UPC barcode?',
    answer: 'Type your 11-digit UPC number (or all 12 digits) into the generator on this page. It adds or checks the check digit and draws a UPC-A barcode you can download as an SVG or PNG and print on labels or packaging.',
  },
  {
    question: 'Is this barcode generator free?',
    answer: 'Yes. There is no sign-up and no watermark, and the barcode is drawn in your browser, so the numbers you type are not sent anywhere.',
  },
  {
    question: 'Where do I get a UPC number?',
    answer: 'To sell through most retailers and marketplaces, your UPC must come from GS1, the organization that issues company prefixes (GS1 US in the United States). A generator only draws the barcode for a number you already have. For stock you only track internally, any number works, though a SKU barcode is more common.',
  },
  {
    question: 'What is the difference between UPC and EAN?',
    answer: 'UPC-A has 12 digits and is used mainly in the US and Canada. EAN-13 has 13 digits and is used in most other countries. A UPC-A is an EAN-13 with a leading zero, and scanners read both.',
  },
  {
    question: 'How is the UPC check digit calculated?',
    answer: 'Add the digits in the odd positions (1st, 3rd, 5th and so on) and multiply by 3, then add the digits in the even positions. The check digit is the number that brings the total up to the next multiple of 10. For 03600029145 the total is 58, so the check digit is 2.',
  },
  {
    question: 'What size should a UPC barcode be?',
    answer: 'The standard UPC-A size is about 1.47 inches wide by 1.02 inches tall, including the numbers. It can be scaled from about 80% to 200%. Keep the white space on both sides clear, and print dark bars on a light background so scanners can read it.',
  },
  {
    question: 'Can I use a barcode for my own inventory?',
    answer: 'Yes. Scanning barcodes when you receive, pick and count stock is faster and more accurate than typing SKUs. Use the manufacturer’s UPC when the product has one, and print your own labels for items that do not.',
  },
  {
    question: 'Does Spark Inventory print barcode labels?',
    answer: 'Yes. Spark stores one or more UPCs on each item and prints barcode labels as a PDF for the items you choose or your whole catalog, with location barcode labels for shelves and bins. The Spark mobile app scans them when you receive, pick and count.',
  },
] as const;
