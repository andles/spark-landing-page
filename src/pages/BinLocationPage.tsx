import { useId, useState } from 'react';
import { ArrowRight, Barcode, CircleCheck, Download, Grid3x3, MapPin, PackageCheck, Plus, Sparkles, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { binFaqs, countCodes, generateBinCodes, MAX_CODES, toCsv, type BinLevel } from '../content/binLocation';
// Every card describes behavior already shipped in the Spark monorepo
// (stock rows keyed by warehouse and location; put-away location chosen when
// receiving purchase orders; Packaging/Reports/LocationBarcodeReport prints
// location barcode labels). Keep it that way when editing.
const sparkCards = [
  { Icon: MapPin, title: 'Stock by warehouse and location', body: 'Spark tracks on-hand stock for each item in each warehouse location, not just a single total.' },
  { Icon: PackageCheck, title: 'Put away as you receive', body: 'Choose the location for each item as a purchase order is received, so the bin is right from the start.' },
  { Icon: Barcode, title: 'Location barcode labels', body: 'Print a barcode label for each location, so bins can be scanned instead of typed.' },
];

interface DraftLevel { key: number; name: string; prefix: string; count: string; style: BinLevel['style'] }

// Example layout only. The page says so next to the inputs.
const exampleLevels: DraftLevel[] = [
  { key: 1, name: 'Aisle', prefix: '', count: '4', style: 'letters' },
  { key: 2, name: 'Rack', prefix: 'R', count: '10', style: 'numbers' },
  { key: 3, name: 'Shelf', prefix: 'S', count: '5', style: 'numbers' },
  { key: 4, name: 'Bin', prefix: 'B', count: '4', style: 'numbers' },
];

const inputClass = 'w-full rounded-lg border border-white/[0.1] bg-[#06080d] px-3 py-2 text-sm text-white outline-none focus:border-cyan-300/50';
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';

function BinCodeGenerator() {
  const id = useId();
  const [levels, setLevels] = useState<DraftLevel[]>(exampleLevels);
  const [nextKey, setNextKey] = useState(5);
  const [separator, setSeparator] = useState('-');
  const setLevel = (key: number, name: keyof Omit<DraftLevel, 'key'>, value: string) => setLevels((current) => current.map((l) => (l.key === key ? { ...l, [name]: value } : l)));
  const parsed: BinLevel[] = levels.map((l) => ({ prefix: l.prefix.trim(), count: l.count === '' ? Number.NaN : Number(l.count), style: l.style }));
  const codes = generateBinCodes(parsed, separator);
  const total = countCodes(parsed);
  const download = () => {
    if (!codes) return;
    const csv = toCsv(levels.map((l, i) => ({ ...parsed[i], prefix: l.name || parsed[i].prefix })), codes, separator);
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bin-locations.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Your layout, biggest level first</p>
        <div className="mt-4 space-y-3">
          {levels.map((level, index) => (
            <fieldset key={level.key} className="grid grid-cols-2 gap-2 rounded-xl border border-white/[0.06] p-3 sm:grid-cols-[1fr_0.6fr_0.6fr_1fr_auto]">
              <legend className="sr-only">Level {index + 1}</legend>
              <label className="block"><span className="text-[11px] text-white/45">Level</span><input aria-label={`Level ${index + 1} name`} value={level.name} onChange={(e) => setLevel(level.key, 'name', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
              <label className="block"><span className="text-[11px] text-white/45">Prefix</span><input aria-label={`Level ${index + 1} prefix`} maxLength={3} value={level.prefix} onChange={(e) => setLevel(level.key, 'prefix', e.target.value.toUpperCase())} className={`mt-1 ${inputClass}`} /></label>
              <label className="block"><span className="text-[11px] text-white/45">How many</span><input aria-label={`Level ${index + 1} count`} type="number" min={1} inputMode="numeric" value={level.count} onChange={(e) => setLevel(level.key, 'count', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
              <label className="block"><span className="text-[11px] text-white/45">Style</span><select aria-label={`Level ${index + 1} style`} value={level.style} onChange={(e) => setLevel(level.key, 'style', e.target.value)} className={`mt-1 ${inputClass}`}><option value="letters">A, B, C</option><option value="numbers">01, 02, 03</option></select></label>
              <button type="button" onClick={() => setLevels((c) => c.filter((l) => l.key !== level.key))} aria-label={`Remove level ${index + 1}`} className="col-span-2 flex h-9 w-9 items-center justify-center self-end justify-self-end rounded-lg sm:col-span-1 border border-white/[0.1] text-white/50 hover:text-white"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
            </fieldset>
          ))}
          <button type="button" onClick={() => { setLevels((c) => [...c, { key: nextKey, name: 'Level', prefix: '', count: '2', style: 'numbers' }]); setNextKey((k) => k + 1); }} className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/[0.08]"><Plus className="h-4 w-4" aria-hidden="true" /> Add level</button>
        </div>
        <label htmlFor={`${id}-sep`} className="mt-5 block max-w-[200px]"><span className="text-sm font-medium text-white/80">Separator</span><select id={`${id}-sep`} value={separator} onChange={(e) => setSeparator(e.target.value)} className={`mt-2 ${inputClass}`}><option value="-">Dash (A-R01)</option><option value=".">Dot (A.R01)</option><option value="/">Slash (A/R01)</option></select></label>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The layout is an example. Replace it with your own aisles, racks, shelves and bins.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        {codes ? (
          <>
            <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Bin locations</p>
              <p className="mt-2 text-4xl font-bold">{total.toLocaleString('en-US')}</p>
              <p className="mt-2 text-sm text-white/60">From {codes[0]} to {codes[codes.length - 1]}{total > MAX_CODES ? `. The list and download stop at the first ${MAX_CODES.toLocaleString('en-US')}.` : '.'}</p>
            </div>
            <div className="max-h-64 overflow-y-auto rounded-2xl border border-white/[0.08] bg-[#090d15] p-4 font-mono text-xs leading-6 text-white/75">
              {codes.slice(0, 60).join('  ')}{codes.length > 60 ? '  ...' : ''}
            </div>
            <button type="button" onClick={download} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold"><Download className="h-4 w-4" aria-hidden="true" /> Download as CSV</button>
          </>
        ) : (
          <div className="rounded-3xl border border-amber-300/20 bg-amber-300/[0.05] p-6 text-sm leading-6 text-amber-100">Give every level a count of 1 or more.</div>
        )}
      </div>
    </div>
  );
}

export function BinLocationPage() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <article>
          <header className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32">
            <div className="absolute inset-0 dot-grid opacity-25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_50%_-5%,rgba(6,182,212,0.15),transparent_65%)]" />
            <ScrollReveal className="relative z-10 mx-auto max-w-[960px] text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs text-cyan-200"><Grid3x3 className="h-4 w-4" aria-hidden="true" /> Guide and code generator</div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Bin location system
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">how to name warehouse bins</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">A bin location is the exact spot an item is stored, written as a short code like A-R03-S02-B04. Describe your aisles, racks, shelves and bins below to generate every code and download them as a CSV for labels.</p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28"><div className="mx-auto max-w-[1120px]"><BinCodeGenerator /></div></section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Naming convention</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to name bin locations</h2>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Zone / aisle → rack → shelf → bin<br />A-R03-S02-B04<br /><br />Locations = aisles × racks × shelves × bins</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Fixed-length parts (R03, not R3) keep codes in walking order when sorted. Add a barcode to every label so receivers and pickers scan instead of type. Counting by location? See <Link to="/cycle-counting/" className={link}>cycle counting</Link>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Example (illustrative)</p>
                  <ul className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">Layout.</span> 4 aisles (A to D), 10 racks each, 5 shelves per rack, 4 bins per shelf.</li>
                    <li><span className="font-semibold text-white">Count.</span> 4 × 10 × 5 × 4 = 800 bin locations.</li>
                    <li><span className="font-semibold text-white">A code.</span> C-R07-S01-B03 is aisle C, rack 7, bottom shelf, third bin.</li>
                  </ul>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the spreadsheet</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Keep track of what is in each bin</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">Codes on labels are half the job; knowing what sits in each bin is the other half. <Link to="/features/warehousing/" className={link}>Spark Inventory warehousing</Link> keeps stock by location.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={60} className="mt-10 grid gap-4 md:grid-cols-3">
                {sparkCards.map(({ Icon, title, body }, index) => (
                  <RevealItem key={title} index={index}><article className="h-full rounded-3xl border border-violet-300/15 bg-violet-300/[0.03] p-6"><Icon className="h-5 w-5 text-violet-300" aria-hidden="true" /><h3 className="mt-6 text-lg font-semibold">{title}</h3><p className="mt-3 text-sm leading-6 text-[#8b95a8]">{body}</p></article></RevealItem>
                ))}
              </ScrollReveal>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.65fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Bin location FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Bin location questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Need barcodes for products too? Use the <Link to="/upc-barcode-generator/" className={link}>UPC barcode generator</Link>. More tools on the <Link to="/tools/" className={link}>free tools page</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {binFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $150K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Know what to put in the bins</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into monthly reorder recommendations, so the bins hold what is actually going to sell.</p>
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
      <AgencyFooter />
    </div>
  );
}
