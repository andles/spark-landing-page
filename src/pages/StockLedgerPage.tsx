import { useId, useState } from 'react';
import { ArrowRight, BookOpen, CircleCheck, Coins, Download, History, MapPin, Plus, Sparkles, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { buildLedger, ledgerCsv, stockLedgerFaqs, type LedgerEntry } from '../content/stockLedger';

// Every card describes behavior already shipped in the Spark monorepo
// (StockMovementMcpTools.GetStockMovements: the Inventory page's movement log
// of receipts, sales, adjustments, moves and transfers with document,
// location, quantity, cost, who did it and the running available total;
// InventoryInsightMcpTools.GetInventoryValue values stock from FIFO or average
// cost layers, per warehouse). Keep it that way when editing.
const sparkCards = [
  { Icon: History, title: 'Every movement, logged', body: 'Receipts, sales, adjustments, moves and transfers for each item at each warehouse, newest first, with the running available total.' },
  { Icon: MapPin, title: 'The document and who did it', body: 'Each line shows the order or adjustment behind it, the location, the quantity, the cost and the person who made it.' },
  { Icon: Coins, title: 'Valued from real costs', body: 'Inventory value comes from the FIFO or average cost of what is on hand, for each warehouse and in total.' },
];

interface DraftEntry { key: number; date: string; reference: string; kind: LedgerEntry['kind']; quantity: string; unitCost: string }

// Example ledger only. The page says so next to the inputs.
const exampleEntries: DraftEntry[] = [
  { key: 1, date: '2026-12-01', reference: 'PO-1041', kind: 'in', quantity: '100', unitCost: '6' },
  { key: 2, date: '2026-12-04', reference: 'SO-2210', kind: 'out', quantity: '80', unitCost: '' },
  { key: 3, date: '2026-12-09', reference: 'PO-1052', kind: 'in', quantity: '60', unitCost: '7' },
  { key: 4, date: '2026-12-12', reference: 'SO-2236', kind: 'out', quantity: '45', unitCost: '' },
];

const usd = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const inputClass = 'w-full rounded-lg border border-white/[0.1] bg-[#06080d] px-3 py-2 text-sm text-white outline-none focus:border-cyan-300/50';
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const num = (value: string) => (value === '' ? Number.NaN : Number(value));

function StockLedgerBuilder() {
  const id = useId();
  const [openingQty, setOpeningQty] = useState('50');
  const [openingCost, setOpeningCost] = useState('5');
  const [entries, setEntries] = useState<DraftEntry[]>(exampleEntries);
  const [nextKey, setNextKey] = useState(5);
  const setEntry = (key: number, name: keyof Omit<DraftEntry, 'key'>, value: string) => setEntries((current) => current.map((e) => (e.key === key ? { ...e, [name]: value } : e)));
  const oq = num(openingQty);
  const oc = num(openingCost);
  const rows = buildLedger(oq, oc, entries.map((e) => ({ date: e.date, reference: e.reference, kind: e.kind, quantity: num(e.quantity), unitCost: e.kind === 'in' ? num(e.unitCost) : 0 })));
  const download = () => {
    if (!rows) return;
    const url = URL.createObjectURL(new Blob([ledgerCsv(oq, oc, rows)], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stock-ledger.csv';
    a.click();
    URL.revokeObjectURL(url);
  };
  const last = rows && rows.length ? rows[rows.length - 1] : null;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <div className="grid grid-cols-2 gap-3">
          <label htmlFor={`${id}-oq`} className="block"><span className="text-sm font-medium text-white/80">Opening quantity</span><input id={`${id}-oq`} type="number" min={0} inputMode="numeric" value={openingQty} onChange={(e) => setOpeningQty(e.target.value)} className={`mt-2 ${inputClass}`} /></label>
          <label htmlFor={`${id}-oc`} className="block"><span className="text-sm font-medium text-white/80">Opening unit cost ($)</span><input id={`${id}-oc`} type="number" min={0} inputMode="decimal" value={openingCost} onChange={(e) => setOpeningCost(e.target.value)} className={`mt-2 ${inputClass}`} /></label>
        </div>
        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Movements, oldest first</p>
        <div className="mt-3 space-y-3">
          {entries.map((entry, index) => (
            <fieldset key={entry.key} className="grid grid-cols-2 gap-2 rounded-xl border border-white/[0.06] p-3 sm:grid-cols-[1fr_0.9fr_0.7fr_0.6fr_0.6fr_auto]">
              <legend className="sr-only">Movement {index + 1}</legend>
              <label className="block"><span className="text-[11px] text-white/45">Date</span><input aria-label={`Movement ${index + 1} date`} type="date" value={entry.date} onChange={(e) => setEntry(entry.key, 'date', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
              <label className="block"><span className="text-[11px] text-white/45">Reference</span><input aria-label={`Movement ${index + 1} reference`} value={entry.reference} onChange={(e) => setEntry(entry.key, 'reference', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
              <label className="block"><span className="text-[11px] text-white/45">Type</span><select aria-label={`Movement ${index + 1} type`} value={entry.kind} onChange={(e) => setEntry(entry.key, 'kind', e.target.value)} className={`mt-1 ${inputClass}`}><option value="in">Receipt (in)</option><option value="out">Issue (out)</option></select></label>
              <label className="block"><span className="text-[11px] text-white/45">Quantity</span><input aria-label={`Movement ${index + 1} quantity`} type="number" min={1} inputMode="numeric" value={entry.quantity} onChange={(e) => setEntry(entry.key, 'quantity', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
              <label className="block"><span className="text-[11px] text-white/45">Unit cost ($)</span><input aria-label={`Movement ${index + 1} unit cost`} type="number" min={0} inputMode="decimal" disabled={entry.kind === 'out'} placeholder={entry.kind === 'out' ? 'Average' : ''} value={entry.kind === 'out' ? '' : entry.unitCost} onChange={(e) => setEntry(entry.key, 'unitCost', e.target.value)} className={`mt-1 ${inputClass} disabled:opacity-50`} /></label>
              <button type="button" onClick={() => setEntries((c) => c.filter((e) => e.key !== entry.key))} aria-label={`Remove movement ${index + 1}`} className="col-span-2 flex h-9 w-9 items-center justify-center self-end justify-self-end rounded-lg border border-white/[0.1] text-white/50 hover:text-white sm:col-span-1"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
            </fieldset>
          ))}
          <button type="button" onClick={() => { setEntries((c) => [...c, { key: nextKey, date: '', reference: '', kind: 'in', quantity: '', unitCost: '' }]); setNextKey((k) => k + 1); }} className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/[0.08]"><Plus className="h-4 w-4" aria-hidden="true" /> Add movement</button>
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The item, orders and costs are example values, not Spark data. Issues go out at weighted average cost.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        {rows ? (
          <>
            <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Closing balance</p>
              <p className="mt-2 text-4xl font-bold">{last ? last.balanceQty : oq} units</p>
              <p className="mt-2 text-sm text-white/60">{usd(last ? last.balanceValue : oq * oc)} at {usd(last ? last.averageCost : oc)} average cost</p>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#090d15]">
              <table className="w-full min-w-[420px] text-left text-xs">
                <thead className="text-white/45"><tr><th className="px-3 py-2 font-medium">Reference</th><th className="px-3 py-2 font-medium">In</th><th className="px-3 py-2 font-medium">Out</th><th className="px-3 py-2 font-medium">Balance</th><th className="px-3 py-2 font-medium">Value</th></tr></thead>
                <tbody className="text-white/80">
                  <tr className="border-t border-white/[0.06]"><td className="px-3 py-2">Opening</td><td className="px-3 py-2" /><td className="px-3 py-2" /><td className="px-3 py-2">{oq}</td><td className="px-3 py-2">{usd(oq * oc)}</td></tr>
                  {rows.map((r, i) => (
                    <tr key={entries[i].key} className="border-t border-white/[0.06]"><td className="px-3 py-2">{r.reference || '-'}</td><td className="px-3 py-2">{r.kind === 'in' ? r.quantity : ''}</td><td className="px-3 py-2">{r.kind === 'out' ? r.quantity : ''}</td><td className="px-3 py-2">{r.balanceQty}</td><td className="px-3 py-2">{usd(r.balanceValue)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button type="button" onClick={download} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold"><Download className="h-4 w-4" aria-hidden="true" /> Download as CSV</button>
          </>
        ) : (
          <div className="rounded-3xl border border-amber-300/20 bg-amber-300/[0.05] p-6 text-sm leading-6 text-amber-100">Give every movement a quantity above 0 and every receipt a unit cost. An issue can&apos;t take out more than the balance.</div>
        )}
      </div>
    </div>
  );
}

export function StockLedgerPage() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <article>
          <header className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32">
            <div className="absolute inset-0 dot-grid opacity-25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_50%_-5%,rgba(6,182,212,0.15),transparent_65%)]" />
            <ScrollReveal className="relative z-10 mx-auto max-w-[960px] text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs text-cyan-200"><BookOpen className="h-4 w-4" aria-hidden="true" /> Guide and ledger builder</div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Stock ledger
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">format, columns and a free builder</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">A stock ledger records every receipt and issue of an item with a running balance in units and value. Enter an opening balance and your movements to build one, then download it as a CSV.</p>
            </ScrollReveal>
          </header>



          <section className="px-6 pb-20 md:px-8 lg:pb-28"><div className="mx-auto max-w-[1120px]"><StockLedgerBuilder /></div></section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">How it works</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Stock ledger format</h2>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Balance qty = previous balance + in − out<br />Average cost = balance value ÷ balance qty<br />Issue value = units out × average cost</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">One ledger per item (and per location, if you hold stock in more than one). The totals of all ledgers should equal inventory in the general ledger. When they do not, <Link to="/inventory-reconciliation/" className={link}>reconcile</Link> against a count. For FIFO instead of average cost, see the <Link to="/fifo-lifo-calculator/" className={link}>FIFO and LIFO calculator</Link>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Example (illustrative)</p>
                  <ul className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">Opening.</span> 50 units at $5 = $250.</li>
                    <li><span className="font-semibold text-white">Receipt PO-1041.</span> 100 at $6 brings it to 150 units worth $850, an average of $5.67.</li>
                    <li><span className="font-semibold text-white">Issue SO-2210.</span> 80 out at the $5.67 average ($453.33) leaves 70 units worth $396.67.</li>
                  </ul>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the spreadsheet</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">A ledger that keeps itself</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A hand-kept ledger is only as current as its last entry. <Link to="/features/warehousing/" className={link}>Spark Inventory</Link> posts each movement as it happens.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Stock ledger FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Stock ledger questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Need the cost behind the balance? Try the <Link to="/ending-inventory-calculator/" className={link}>ending inventory calculator</Link>. More tools on the <Link to="/tools/" className={link}>free tools page</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {stockLedgerFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $150K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Let every movement post itself</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into monthly reorder recommendations, so the balance is right whenever you look.</p>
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
