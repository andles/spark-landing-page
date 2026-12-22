import { useState } from 'react';
import { ArrowRight, CircleCheck, ClipboardCheck, History, Plus, Scale, Sparkles, Trash2, BookOpenCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { reconcile, reconciliationFaqs, reconciliationSteps } from '../content/reconciliation';

// Every card describes behavior already shipped in the Spark monorepo
// (StockMovementMcpTools.AdjustStock mode=count sets a location's on-hand to
// the counted quantity, the Inventory page's Adjust action; GetStockMovements
// is the movement log with document, location, quantity, cost and who did it;
// AccountingEventType InventoryAdjustmentCycleCountUp/Down route to the ledger).
const sparkCards = [
  { Icon: ClipboardCheck, title: 'Counts by location', body: 'Record a count for each item at each location. The count sets on-hand there, with the before and after shown first.' },
  { Icon: History, title: 'A movement log to explain it', body: 'Every receipt, sale, adjustment and move is logged with the document, location, quantity and who did it.' },
  { Icon: BookOpenCheck, title: 'Adjustments reach the books', body: 'Count adjustments post their accounting entries, so the ledger follows the shelf.' },
];

interface DraftLine { key: number; sku: string; onRecord: string; counted: string; unitCost: string }

// Example count only. The page says so next to the inputs.
const exampleLines: DraftLine[] = [
  { key: 1, sku: 'TEE-BLK-M', onRecord: '120', counted: '114', unitCost: '8' },
  { key: 2, sku: 'MUG-12OZ', onRecord: '40', counted: '40', unitCost: '25' },
  { key: 3, sku: 'CAP-NAVY', onRecord: '65', counted: '71', unitCost: '11' },
  { key: 4, sku: 'BAG-TOTE', onRecord: '30', counted: '22', unitCost: '14' },
];

const usd = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const signed = (value: number) => (value > 0 ? `+${usd(value)}` : usd(value));
const inputClass = 'w-full rounded-lg border border-white/[0.1] bg-[#06080d] px-3 py-2 text-sm text-white outline-none focus:border-cyan-300/50';
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const num = (value: string) => (value === '' ? Number.NaN : Number(value));

function ReconciliationSheet() {
  const [lines, setLines] = useState<DraftLine[]>(exampleLines);
  const [nextKey, setNextKey] = useState(5);
  const setLine = (key: number, name: keyof Omit<DraftLine, 'key'>, value: string) => setLines((current) => current.map((l) => (l.key === key ? { ...l, [name]: value } : l)));
  const r = reconcile(lines.map((l) => ({ sku: l.sku, onRecord: num(l.onRecord), counted: num(l.counted), unitCost: num(l.unitCost) })));

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Record vs count</p>
        <div className="mt-4 space-y-3">
          {lines.map((line, index) => {
            const v = r?.lines[index];
            return (
              <fieldset key={line.key} className="grid grid-cols-2 gap-2 rounded-xl border border-white/[0.06] p-3 sm:grid-cols-[1fr_0.7fr_0.7fr_0.7fr_auto]">
                <legend className="sr-only">Item {index + 1}</legend>
                <label className="block"><span className="text-[11px] text-white/45">SKU</span><input aria-label={`Item ${index + 1} SKU`} value={line.sku} onChange={(e) => setLine(line.key, 'sku', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
                <label className="block"><span className="text-[11px] text-white/45">On record</span><input aria-label={`Item ${index + 1} on record`} type="number" min={0} inputMode="numeric" value={line.onRecord} onChange={(e) => setLine(line.key, 'onRecord', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
                <label className="block"><span className="text-[11px] text-white/45">Counted</span><input aria-label={`Item ${index + 1} counted`} type="number" min={0} inputMode="numeric" value={line.counted} onChange={(e) => setLine(line.key, 'counted', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
                <label className="block"><span className="text-[11px] text-white/45">Unit cost ($)</span><input aria-label={`Item ${index + 1} unit cost`} type="number" min={0} inputMode="decimal" value={line.unitCost} onChange={(e) => setLine(line.key, 'unitCost', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
                <button type="button" onClick={() => setLines((c) => c.filter((l) => l.key !== line.key))} aria-label={`Remove item ${index + 1}`} className="col-span-2 flex h-9 w-9 items-center justify-center self-end justify-self-end rounded-lg border border-white/[0.1] text-white/50 hover:text-white sm:col-span-1"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                {v && v.units !== 0 ? <p className={`col-span-2 text-xs sm:col-span-5 ${v.units < 0 ? 'text-rose-300' : 'text-emerald-300'}`}>{v.units > 0 ? '+' : ''}{v.units} units, {signed(v.value)}{v.pct !== null ? ` (${v.pct > 0 ? '+' : ''}${v.pct.toFixed(1)}%)` : ''}</p> : null}
              </fieldset>
            );
          })}
          <button type="button" onClick={() => { setLines((c) => [...c, { key: nextKey, sku: '', onRecord: '', counted: '', unitCost: '' }]); setNextKey((k) => k + 1); }} className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/[0.08]"><Plus className="h-4 w-4" aria-hidden="true" /> Add item</button>
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The items and quantities are example values, not Spark data. Replace them with your own count.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        {r ? (
          <>
            <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Net variance</p>
              <p className="mt-2 text-4xl font-bold">{signed(r.netValue)}</p>
              <p className="mt-2 text-sm text-white/60">Record {usd(r.recordValue)}, counted {usd(r.countedValue)}</p>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-4"><dt className="text-white/50">Gross variance</dt><dd className="mt-1 text-lg font-semibold">{usd(r.grossValue)}</dd><dd className="text-xs text-white/45">Overs and shorts added up</dd></div>
              <div className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-4"><dt className="text-white/50">Items that matched</dt><dd className="mt-1 text-lg font-semibold">{r.matched} of {r.lines.length}</dd><dd className="text-xs text-white/45">{r.accuracy.toFixed(0)}% record accuracy</dd></div>
            </dl>
          </>
        ) : (
          <div className="rounded-3xl border border-amber-300/20 bg-amber-300/[0.05] p-6 text-sm leading-6 text-amber-100">Give every item a record quantity, a count and a unit cost of 0 or more.</div>
        )}
      </div>
    </div>
  );
}

export function InventoryReconciliationPage() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <article>
          <header className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32">
            <div className="absolute inset-0 dot-grid opacity-25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_50%_-5%,rgba(6,182,212,0.15),transparent_65%)]" />
            <ScrollReveal className="relative z-10 mx-auto max-w-[960px] text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs text-cyan-200"><Scale className="h-4 w-4" aria-hidden="true" /> Guide and variance sheet</div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Inventory reconciliation
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">how to reconcile stock to the count</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">Inventory reconciliation is matching your stock records to what is physically there. Enter what the record says and what you counted to see the variance for each item, in units and dollars, and the net and gross totals.</p>
            </ScrollReveal>
          </header>


          <section className="px-6 pb-20 md:px-8 lg:pb-28"><div className="mx-auto max-w-[1120px]"><ReconciliationSheet /></div></section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">The process</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to reconcile inventory</h2>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Variance units = counted − on record<br />Variance $ = variance units × unit cost<br />Gross variance = sum of |variance $|</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Look at gross variance, not just net: overs and shorts can cancel out on paper. To count a slice of items every week instead of everything at once, see <Link to="/cycle-counting/" className={link}>cycle counting</Link>. Shortages that keep repeating belong in the <Link to="/inventory-shrinkage-calculator/" className={link}>shrinkage calculator</Link>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Step by step</p>
                  <ul className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li className="list-none">{reconciliationSteps.map((step, index) => <span key={step.title} className="mb-4 block"><span className="font-semibold text-white">{index + 1}. {step.title}.</span> {step.body}</span>)}</li>
                  </ul>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the spreadsheet</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Reconcile where the stock is tracked</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A spreadsheet shows the gap; finding why takes the history. <Link to="/features/warehousing/" className={link}>Spark Inventory warehousing</Link> keeps counts and movements together.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Reconciliation FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Inventory reconciliation questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Need a count sheet? The <Link to="/inventory-template/" className={link}>inventory template</Link> includes one. More tools on the <Link to="/tools/" className={link}>free tools page</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {reconciliationFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $150K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Keep records that match the shelf</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into monthly reorder recommendations, so reorders are based on what is really there.</p>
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
