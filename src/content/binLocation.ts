// Bin location code generator for the public bin location page. Every value is
// typed in by the visitor; nothing here is Spark data.

export interface BinLevel {
  /** Short name shown in the code, e.g. "A" for aisle or "Z" for zone. */
  prefix: string;
  /** How many of this level sit inside each one of the level above. */
  count: number;
  /** Letters (A, B, C...) or zero-padded numbers (01, 02...). */
  style: 'letters' | 'numbers';
}

export const MAX_CODES = 5000;

function letters(index: number): string {
  let n = index + 1;
  let out = '';
  while (n > 0) {
    const r = (n - 1) % 26;
    out = String.fromCharCode(65 + r) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

export function levelValue(level: BinLevel, index: number): string {
  if (level.style === 'letters') return letters(index);
  const width = Math.max(2, String(level.count).length);
  return String(index + 1).padStart(width, '0');
}

export function countCodes(levels: readonly BinLevel[]): number {
  return levels.reduce((total, level) => total * Math.max(0, Math.floor(level.count)), levels.length ? 1 : 0);
}

/** Every code in order, e.g. A01-R02-S03-B04, capped at MAX_CODES. Null when a level is empty. */
export function generateBinCodes(levels: readonly BinLevel[], separator = '-'): string[] | null {
  if (levels.length === 0 || levels.some((l) => !Number.isFinite(l.count) || Math.floor(l.count) < 1)) return null;
  let codes = [''];
  for (const level of levels) {
    const next: string[] = [];
    for (const code of codes) {
      for (let i = 0; i < Math.floor(level.count); i += 1) {
        next.push(`${code}${code ? separator : ''}${level.prefix}${levelValue(level, i)}`);
        if (next.length >= MAX_CODES) break;
      }
      if (next.length >= MAX_CODES) break;
    }
    codes = next;
  }
  return codes;
}

/** CSV with one row per code and one column per level, for import or label printing. */
export function toCsv(levels: readonly BinLevel[], codes: readonly string[], separator = '-'): string {
  const header = ['Location code', ...levels.map((l, i) => l.prefix || `Level ${i + 1}`)];
  const rows = codes.map((code) => [code, ...code.split(separator)]);
  return [header, ...rows].map((r) => r.map((cell) => (/[",\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell)).join(',')).join('\n');
}

export const binFaqs = [
  {
    question: 'What is a bin location?',
    answer: 'A bin location is the exact spot in a warehouse where an item is stored, written as a short code such as A03-R02-S04-B01: aisle 3, rack 2, shelf 4, bin 1. It tells a picker where to go without having to know the stock.',
  },
  {
    question: 'How do you set up a bin location system?',
    answer: 'Decide the levels your space has (zone, aisle, rack, shelf, bin), pick a fixed format for each, label every location with its code and a barcode, then record which item lives in which bin. Walk the codes in the same order pickers walk the floor.',
  },
  {
    question: 'What is a good bin location naming convention?',
    answer: 'Go from big to small (zone, aisle, rack, shelf, bin), keep each part a fixed length with leading zeros (A01, not A1) so codes sort correctly, use one separator, and skip letters that look like numbers, such as I and O, if people will read codes aloud.',
  },
  {
    question: 'What is the difference between fixed and random bin locations?',
    answer: 'With fixed locations each item always lives in the same bin. With random (dynamic) locations stock goes in any free bin and the system remembers where. Fixed is easier on paper; random uses space better but needs software to track it.',
  },
  {
    question: 'Should bin labels have barcodes?',
    answer: 'Yes, if anyone scans. A barcode on each bin lets a picker or receiver scan the location and the item, so stock is recorded in the right place without typing.',
  },
  {
    question: 'How many bin locations do I need?',
    answer: 'Multiply the count at each level: 4 aisles × 10 racks × 5 shelves × 4 bins is 800 locations. Leave spare capacity for growth and seasonal stock.',
  },
  {
    question: 'Does Spark Inventory track stock by bin location?',
    answer: 'Yes. Spark tracks stock by warehouse and location, lets you choose where each item is put away when you receive it, and prints location barcode labels so bins can be scanned.',
  },
] as const;
