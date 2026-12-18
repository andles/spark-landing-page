import { useId, useState } from 'react';
import { ArrowRight, BellRing, CircleCheck, Layers, Plus, RotateCcw, ScanLine, Sparkles, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { fefoFaqs, rotateStock } from '../content/fefo';
// Every card describes behavior already shipped in the Spark monorepo
// (Inventory rows carry TrackingLot and TrackingExpiry; InventoryService and
// PickListMcpTools pick oldest stock first as earliest expiry, then oldest
// receipt; ExpiryDecisionContextBuilder backs expiry signals). Keep it that way.
const sparkCards = [
  { Icon: Layers, title: 'Lot and expiry on every receipt', body: 'Spark records the lot and expiry date on stock as it is received, by location.' },
  { Icon: ScanLine, title: 'Earliest expiry picked first', body: 'When Spark picks the oldest stock, it takes the earliest expiry first, then the oldest receipt.' },
  { Icon: BellRing, title: 'Expiring stock flagged', body: 'Stock nearing its expiry date is flagged, with what it is worth, so you can act before writing it off.' },
];

interface DraftLot { key: number; label: string; units: string; received: string; expires: string }

// Example lots only. The page says so next to the inputs.
const exampleLots: DraftLot[] = [
  { key: 1, label: 'Lot A', units: '40', received: '2026-11-01', expires: '2027-03-01' },
  { key: 2, label: 'Lot B', units: '60', received: '2026-11-20', expires: '2027-01-15' },
  { key: 3, label: 'Lot C', units: '50', received: '2026-12-10', expires: '2027-06-01' },
];

const inputClass = 'w-full rounded-lg border border-white/[0.1] bg-[#06080d] px-3 py-2 text-sm text-white outline-none focus:border-cyan-300/50';
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const num = (value: string) => (value === '' ? Number.NaN : Number(value));

function RotationPlanner() {
  const id = useId();
  const [lots, setLots] = useState<DraftLot[]>(exampleLots);
  const [nextKey, setNextKey] = useState(4);
  const [pick, setPick] = useState('80');
  const [daily, setDaily] = useState('2');
  const [today, setToday] = useState('2026-12-17');
  const setLot = (key: number, name: keyof Omit<DraftLot, 'key'>, value: string) => setLots((current) => current.map((l) => (l.key === key ? { ...l, [name]: value } : l)));
  const addLot = () => {
    setLots((current) => [...current, { key: nextKey, label: `Lot ${String.fromCharCode(64 + ((current.length % 26) + 1))}`, units: '', received: '', expires: '' }]);
    setNextKey((k) => k + 1);
  };
  const r = rotateStock(lots.map((l) => ({ label: l.label, units: num(l.units), received: l.received, expires: l.expires })), num(pick), num(daily), today);
  const list = (picks: { label: string; units: number }[]) => picks.map((p) => `${p.units} from ${p.label}`).join(', ') || 'Nothing to pick';

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Lots on hand</p>
        <div className="mt-4 space-y-3">
          {lots.map((lot, index) => (
            <fieldset key={lot.key} className="grid grid-cols-2 gap-2 rounded-xl border border-white/[0.06] p-3 sm:grid-cols-[0.8fr_0.6fr_1fr_1fr_auto]">
              <legend className="sr-only">Lot {index + 1}</legend>
              <label className="block"><span className="text-[11px] text-white/45">Lot</span><input aria-label={`Lot ${index + 1} name`} value={lot.label} onChange={(e) => setLot(lot.key, 'label', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
              <label className="block"><span className="text-[11px] text-white/45">Units</span><input aria-label={`Lot ${index + 1} units`} type="number" min={0} inputMode="numeric" value={lot.units} onChange={(e) => setLot(lot.key, 'units', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
              <label className="block"><span className="text-[11px] text-white/45">Received</span><input aria-label={`Lot ${index + 1} received date`} type="date" value={lot.received} onChange={(e) => setLot(lot.key, 'received', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
              <label className="block"><span className="text-[11px] text-white/45">Expires</span><input aria-label={`Lot ${index + 1} expiry date`} type="date" value={lot.expires} onChange={(e) => setLot(lot.key, 'expires', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
              <button type="button" onClick={() => setLots((c) => c.filter((l) => l.key !== lot.key))} aria-label={`Remove lot ${index + 1}`} className="col-span-2 flex h-9 w-9 items-center justify-center self-end justify-self-end rounded-lg sm:col-span-1 border border-white/[0.1] text-white/50 hover:text-white"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
            </fieldset>
          ))}
          <button type="button" onClick={addLot} className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/[0.08]"><Plus className="h-4 w-4" aria-hidden="true" /> Add lot</button>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <NumberField id={`${id}-pick`} label="Units to pick now" value={pick} onChange={setPick} suffix="units" />
          <NumberField id={`${id}-daily`} label="Average sales per day" value={daily} onChange={setDaily} suffix="units" />
        </div>
        <label htmlFor={`${id}-today`} className="mt-5 block"><span className="text-sm font-medium text-white/80">Today</span><input id={`${id}-today`} type="date" value={today} onChange={(e) => setToday(e.target.value)} className="mt-2 w-full rounded-xl border border-white/[0.1] bg-[#06080d] px-4 py-3 text-base text-white outline-none focus:border-cyan-300/50" /></label>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The lots and dates are example values, not Spark data. Replace them with your own.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        {r ? (
          <>
            <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Pick by FEFO</p>
              <p className="mt-2 text-xl font-bold">{list(r.fefo)}</p>
              <p className="mt-3 text-sm text-white/55">FIFO would pick: {list(r.fifo)}</p>
            </div>
            <div className={`rounded-3xl border p-6 ${r.atRisk.length ? 'border-amber-300/25 bg-amber-300/[0.05]' : 'border-emerald-300/20 bg-emerald-300/[0.04]'}`}>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/60">Will it sell before it expires?</p>
              {r.atRisk.length ? (
                <ul className="mt-3 space-y-2 text-sm">{r.atRisk.map((lot) => <li key={lot.label + lot.expires}><span className="font-semibold">{lot.label}:</span> about {lot.unitsLeft} units left on {lot.expires}</li>)}</ul>
              ) : <p className="mt-3 text-sm">Every lot sells out before it expires at this rate.</p>}
              <p className="mt-3 text-xs text-white/45">Selling in FEFO order at the daily rate, starting today.</p>
            </div>
          </>
        ) : (
          <div className="rounded-3xl border border-amber-300/20 bg-amber-300/[0.05] p-6 text-sm leading-6 text-amber-100">Add at least one lot with units, a received date and an expiry date. Units to pick can't be more than you have.</div>
        )}
      </div>
    </div>
  );
}

export function FefoStockRotationPage() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <article>
          <header className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32">
            <div className="absolute inset-0 dot-grid opacity-25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_50%_-5%,rgba(6,182,212,0.15),transparent_65%)]" />
            <ScrollReveal className="relative z-10 mx-auto max-w-[960px] text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs text-cyan-200"><RotateCcw className="h-4 w-4" aria-hidden="true" /> Guide and planner</div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                FEFO vs FIFO
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">first expired, first out stock rotation</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">FEFO means picking the stock that expires soonest first. Enter your lots below to see what FEFO picks, what FIFO would pick, and which lots will still be on the shelf when they expire.</p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28"><div className="mx-auto max-w-[1120px]"><RotationPlanner /></div></section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Stock rotation</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">FEFO and FIFO, side by side</h2>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">FIFO: pick the oldest receipt first<br />FEFO: pick the earliest expiry first<br /><br />They match until a newer delivery expires sooner.</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">FEFO is about which units you pick. For which cost goes to cost of goods sold, see the <Link to="/fifo-lifo-calculator/" className={link}>FIFO and LIFO calculator</Link>. For stock that expired anyway, the <Link to="/inventory-write-off-calculator/" className={link}>write-off calculator</Link>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Example (illustrative)</p>
                  <ul className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">Lot A</span> arrived Nov 1 and expires Mar 1. <span className="font-semibold text-white">Lot B</span> arrived later, Nov 20, but expires sooner, Jan 15.</li>
                    <li><span className="font-semibold text-white">FIFO</span> picks Lot A first because it came in first, and leaves Lot B to age.</li>
                    <li><span className="font-semibold text-white">FEFO</span> picks Lot B first because it expires first. At 2 a day, only about 2 units of Lot B are left at its expiry, instead of most of the lot.</li>
                  </ul>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the clipboard</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">FEFO without a lot log</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">FEFO only works if every picker knows which lot to take. <Link to="/features/warehousing/" className={link}>Spark Inventory warehousing</Link> keeps the lot and expiry on the stock.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">FEFO FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">FEFO and stock rotation questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Counting what is on the shelf? See <Link to="/cycle-counting/" className={link}>cycle counting</Link>. More tools on the <Link to="/tools/" className={link}>free tools page</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {fefoFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $150K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Order what sells before it expires</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into monthly reorder recommendations, so less stock is still on the shelf at its expiry date.</p>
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
