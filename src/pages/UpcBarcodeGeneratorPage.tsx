import { useId, useState } from 'react';
import { ArrowRight, Barcode, CircleCheck, Download, FileText, MapPin, Printer, ScanLine, Sparkles, Tags } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { barcodeFaqs, dataLength, encodeBarcode, type Symbology } from '../content/upcBarcode';

// Every card describes behavior already shipped in the Spark monorepo
// (Item.Upcs, the item-barcodes report: a PDF of labels for chosen items or
// the whole catalog, LocationBarcodeReport, mobile scan receiving and
// picking); keep it that way when editing.
const sparkCards = [
  { Icon: Tags, title: 'UPCs on every item', body: 'Store one or more UPCs on each item, so a scan finds the right product whatever barcode is on the box.' },
  { Icon: FileText, title: 'Labels for the whole catalog', body: 'Print barcode labels as a PDF for the items you pick, or for every item at once.' },
  { Icon: MapPin, title: 'Shelf and bin labels', body: 'Print location barcode labels too, so stock is put away and picked from the right place.' },
  { Icon: ScanLine, title: 'Scan to receive and pick', body: 'Scan items in with the mobile app when a purchase order arrives, and scan them out when you pick orders.' },
];

const MODULE = 2;
const QUIET = 11;
const BAR_HEIGHT = 120;
const GUARD_EXTRA = 10;
const TEXT_SIZE = 18;

interface Geometry { width: number; height: number; bars: { x: number; w: number; h: number }[]; text: { x: number; s: string }[] }

/** Lays out the 95 modules with guard bars and the human-readable digits. */
function layout(modules: string, digits: string, symbology: Symbology): Geometry {
  const long = (i: number) => i < 3 || (i >= 45 && i < 50) || i >= 92 || (symbology === 'upc-a' && (i < 10 || i >= 85));
  const bars: Geometry['bars'] = [];
  let i = 0;
  while (i < modules.length) {
    if (modules[i] === '1') {
      let j = i;
      while (j < modules.length && modules[j] === '1') j += 1;
      bars.push({ x: (QUIET + i) * MODULE, w: (j - i) * MODULE, h: BAR_HEIGHT + (long(i) ? GUARD_EXTRA : 0) });
      i = j;
    } else i += 1;
  }
  const at = (module: number) => (QUIET + module) * MODULE;
  const text: Geometry['text'] = symbology === 'upc-a'
    ? [{ x: at(-5), s: digits[0] }, { x: at(27.5), s: digits.slice(1, 6) }, { x: at(67.5), s: digits.slice(6, 11) }, { x: at(100), s: digits[11] }]
    : [{ x: at(-5), s: digits[0] }, { x: at(24), s: digits.slice(1, 7) }, { x: at(71), s: digits.slice(7) }];
  return { width: (95 + QUIET * 2) * MODULE, height: BAR_HEIGHT + GUARD_EXTRA + TEXT_SIZE + 8, bars, text };
}

function toSvg(g: Geometry): string {
  const rects = g.bars.map((b) => `<rect x="${b.x}" y="4" width="${b.w}" height="${b.h}"/>`).join('');
  const labels = g.text.map((t) => `<text x="${t.x}" y="${g.height - 4}" text-anchor="middle">${t.s}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${g.width}" height="${g.height}" viewBox="0 0 ${g.width} ${g.height}"><rect width="100%" height="100%" fill="#fff"/><g fill="#000">${rects}</g><g font-family="monospace" font-size="${TEXT_SIZE}" fill="#000">${labels}</g></svg>`;
}

function toPngDataUrl(g: Geometry, scale = 3): string {
  const canvas = document.createElement('canvas');
  canvas.width = g.width * scale;
  canvas.height = g.height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.scale(scale, scale);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, g.width, g.height);
  ctx.fillStyle = '#000';
  for (const b of g.bars) ctx.fillRect(b.x, 4, b.w, b.h);
  ctx.font = `${TEXT_SIZE}px monospace`;
  ctx.textAlign = 'center';
  for (const t of g.text) ctx.fillText(t.s, t.x, g.height - 4);
  return canvas.toDataURL('image/png');
}

const messages = {
  'not-digits': 'Use digits only.',
  'wrong-length': (n: number) => `Enter ${n} digits, or ${n + 1} with the check digit.`,
  'bad-check-digit': (d: number) => `That check digit is wrong. It should be ${d}.`,
};
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';

function BarcodeGenerator() {
  const id = useId();
  const [symbology, setSymbology] = useState<Symbology>('upc-a');
  const [value, setValue] = useState('03600029145');
  const result = encodeBarcode(value, symbology);
  const geometry = result.ok ? layout(result.modules, result.digits, symbology) : null;
  const n = dataLength[symbology];

  const download = (kind: 'svg' | 'png') => {
    if (!geometry || !result.ok) return;
    const href = kind === 'svg' ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(toSvg(geometry))}` : toPngDataUrl(geometry);
    const a = document.createElement('a');
    a.href = href;
    a.download = `${symbology}-${result.digits}.${kind}`;
    a.click();
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr] print:block">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8 print:hidden">
        <fieldset>
          <legend className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Barcode type</legend>
          <div className="mt-4 grid grid-cols-2 gap-2" role="radiogroup">
            {([['upc-a', 'UPC-A (12 digits)'], ['ean-13', 'EAN-13 (13 digits)']] as const).map(([key, label]) => (
              <button key={key} type="button" role="radio" aria-checked={symbology === key} onClick={() => setSymbology(key)} className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${symbology === key ? 'border-cyan-300/60 bg-cyan-300/[0.1] text-white' : 'border-white/[0.1] bg-white/[0.02] text-white/60 hover:text-white'}`}>
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <label htmlFor={`${id}-number`} className="mt-7 block">
          <span className="text-sm font-medium text-white/80">{symbology === 'upc-a' ? 'UPC number' : 'EAN number'}</span>
          <span className="mt-1 block text-xs leading-5 text-white/45">{n} digits and we add the check digit, or all {n + 1} and we check it.</span>
          <input id={`${id}-number`} inputMode="numeric" autoComplete="off" value={value} onChange={(e) => setValue(e.target.value)} className="mt-3 w-full rounded-xl border border-white/[0.1] bg-[#06080d] px-4 py-3 font-mono text-lg tracking-wider text-white outline-none focus:border-cyan-300/50" />
        </label>
        <p className="mt-3 min-h-5 text-sm" aria-live="polite">
          {result.ok ? (
            <span className="text-emerald-300">Check digit {result.checkDigit}{result.checkDigitWasGiven ? ' is correct.' : ' added.'}</span>
          ) : (
            <span className="text-amber-200">{result.reason === 'not-digits' ? messages['not-digits'] : result.reason === 'wrong-length' ? messages['wrong-length'](n) : messages['bad-check-digit'](result.expected ?? 0)}</span>
          )}
        </p>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The starting number is an example. To sell in stores, your UPC must be issued by GS1. The barcode is drawn in your browser and nothing you type is sent anywhere.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start print:static">
        <div className="flex min-h-[260px] items-center justify-center rounded-3xl bg-white p-6 shadow-xl sm:p-10 print:rounded-none print:p-0 print:shadow-none">
          {geometry ? (
            <svg role="img" aria-label={result.ok ? `${symbology === 'upc-a' ? 'UPC-A' : 'EAN-13'} barcode for ${result.digits}` : 'Barcode'} viewBox={`0 0 ${geometry.width} ${geometry.height}`} className="h-auto w-full max-w-[420px]">
              <rect width="100%" height="100%" fill="#fff" />
              <g fill="#000">{geometry.bars.map((b) => <rect key={b.x} x={b.x} y={4} width={b.w} height={b.h} />)}</g>
              <g fontFamily="monospace" fontSize={TEXT_SIZE} fill="#000">{geometry.text.map((t) => <text key={t.x} x={t.x} y={geometry.height - 4} textAnchor="middle">{t.s}</text>)}</g>
            </svg>
          ) : (
            <p className="text-sm text-slate-500">Your barcode appears here.</p>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-3 print:hidden">
          <button type="button" disabled={!geometry} onClick={() => download('png')} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold disabled:opacity-40"><Download className="h-4 w-4" aria-hidden="true" /> PNG</button>
          <button type="button" disabled={!geometry} onClick={() => download('svg')} className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold hover:bg-white/[0.08] disabled:opacity-40"><Download className="h-4 w-4" aria-hidden="true" /> SVG</button>
          <button type="button" disabled={!geometry} onClick={() => window.print()} className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold hover:bg-white/[0.08] disabled:opacity-40"><Printer className="h-4 w-4" aria-hidden="true" /> Print</button>
        </div>
        <p className="text-xs leading-5 text-white/45 print:hidden">SVG stays sharp at any size, best for packaging. PNG is a high-resolution image for labels and documents.</p>
      </div>
    </div>
  );
}

export function UpcBarcodeGeneratorPage() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white print:bg-white">
      <div className="print:hidden"><AgencyHeader /></div>
      <main>
        <article>
          <header className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32 print:hidden">
            <div className="absolute inset-0 dot-grid opacity-25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_50%_-5%,rgba(6,182,212,0.15),transparent_65%)]" />
            <ScrollReveal className="relative z-10 mx-auto max-w-[960px] text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs text-cyan-200">
                <Barcode className="h-4 w-4" aria-hidden="true" /> Free tool, no sign-up
              </div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Free UPC barcode generator
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">UPC-A and EAN-13, with check digit</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Type your UPC or EAN number to get a scannable barcode. The check digit is added or checked for you. Download it as a PNG or SVG, or print it. No watermark.
              </p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28 print:p-0">
            <div className="mx-auto max-w-[1120px]"><BarcodeGenerator /></div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">How a UPC works</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">What the 12 digits mean</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">A UPC is a GTIN-12: a company prefix from GS1, an item number you assign, and a check digit. Read how it relates to other product codes in <Link to="/blog/gtin-vs-upc/" className={link}>GTIN vs UPC</Link>, and give products without one an internal code with the <Link to="/blog/sku-generator/" className={link}>SKU generator</Link>.</p>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Check digit:<br />3 × (sum of odd-position digits)<br />+ (sum of even-position digits)<br />→ round up to the next 10</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Worked example: 03600029145</p>
                  <ol className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">1. Odd positions.</span> 0 + 6 + 0 + 2 + 1 + 5 = 14, × 3 = 42.</li>
                    <li><span className="font-semibold text-white">2. Even positions.</span> 3 + 0 + 0 + 9 + 4 = 16.</li>
                    <li><span className="font-semibold text-white">3. Total.</span> 42 + 16 = 58. The next multiple of 10 is 60.</li>
                    <li><span className="font-semibold text-white">4. Check digit.</span> 60 − 58 = 2, so the full UPC is 036000291452.</li>
                  </ol>
                  <p className="mt-5 text-xs leading-5 text-white/45">Scanners recompute this digit on every read and reject the scan if it does not match, which catches most typing and printing errors.</p>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Put the barcodes to work</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Scan your stock instead of typing it</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A barcode only saves time if your inventory system reads it. <Link to="/features/mobile/" className={link}>Spark Inventory’s mobile app</Link> does, from receiving to picking.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={60} className="mt-10 grid gap-4 md:grid-cols-2">
                {sparkCards.map(({ Icon, title, body }, index) => (
                  <RevealItem key={title} index={index}>
                    <article className="h-full rounded-3xl border border-violet-300/15 bg-violet-300/[0.03] p-6">
                      <Icon className="h-5 w-5 text-violet-300" aria-hidden="true" />
                      <h3 className="mt-6 text-lg font-semibold">{title}</h3>
                      <p className="mt-3 text-sm leading-6 text-[#8b95a8]">{body}</p>
                    </article>
                  </RevealItem>
                ))}
              </ScrollReveal>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.65fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Barcode FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">UPC barcode questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Labeling stock you count often? See how <Link to="/cycle-counting/" className={link}>cycle counting</Link> works.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {barcodeFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24 print:hidden">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $150K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Barcoded stock, forecast reorders</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into monthly reorder recommendations, so the products you label stay in stock.</p>
              <ul className="mx-auto mt-6 flex max-w-xl flex-col gap-2 text-left text-sm text-white/70 sm:items-center">
                {['Free under $150K: full platform, Demand ESP forecasts, and draft POs with starter Sparki', 'Unlimited users, SKUs, and warehouses on every plan', 'Paid (from $149/mo): full Sparki AI, Text with Sparki, and 14-day free trial'].map((item) => <li key={item} className="flex items-center gap-3"><CircleCheck className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />{item}</li>)}
              </ul>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <a href="https://app.sparkinventory.com/sign-up" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-7 text-sm font-semibold">Start Free <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
                <Link to="/chatgpt-inventory-management/" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-7 text-sm font-semibold hover:bg-white/[0.08]"><Sparkles className="h-4 w-4" aria-hidden="true" /> Use Spark in ChatGPT or Claude</Link>
              </div>
            </ScrollReveal>
          </footer>
        </article>
      </main>
      <div className="print:hidden"><AgencyFooter /></div>
    </div>
  );
}
