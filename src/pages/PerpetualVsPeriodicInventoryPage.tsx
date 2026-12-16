import { useId, useState } from 'react';
import { ArrowRight, ArrowRightLeft, CircleCheck, ClipboardCheck, PackageCheck, Scale, Sparkles, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { comparePerpetualPeriodic, systemFaqs } from '../content/perpetualPeriodic';

// Every card describes behavior already shipped in the Spark monorepo
// (stock by location updated on PO receipt, shipment, transfer and
// StockAdjustmentService; SaleCostPoster costs shipments by FIFO or average;
// cycle counts). Keep it that way when editing.
const sparkCards = [
  { Icon: PackageCheck, title: 'Receipts add stock', body: 'Receiving a purchase order adds the units to the location they landed in, at what you paid.' },
  { Icon: Truck, title: 'Shipments relieve it', body: 'Shipping a sale takes the units out and costs them by FIFO or average cost, so cost of goods sold is recorded as it happens.' },
  { Icon: ArrowRightLeft, title: 'Transfers and adjustments', body: 'Moves between locations and adjustments for damage or loss each update the balance.' },
  { Icon: ClipboardCheck, title: 'Cycle counts check the books', body: 'Count a few items at a time and Spark shows where the shelf and the book balance disagree.' },
];

const usd = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const units = (value: number) => `${value.toLocaleString('en-US')} units`;
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const num = (value: string) => (value === '' ? Number.NaN : Number(value));

const rows = [
  ['When stock is updated', 'At every receipt, sale, transfer and adjustment', 'Only when you count'],
  ['Stock on hand between counts', 'Known from the running balance', 'Unknown, estimated'],
  ['Cost of goods sold', 'Recorded with each sale', 'Beginning + purchases − ending count'],
  ['Shrinkage', 'Shown as a gap between books and count', 'Hidden inside cost of goods sold'],
  ['Reordering', 'Can trigger from live stock levels', 'Relies on the last count or a guess'],
  ['Effort', 'Needs software and scanning discipline', 'Little day to day, a big count each period'],
] as const;

function SystemsCalculator() {
  const id = useId();
  // Example values only. The page says so next to the inputs.
  const [beginning, setBeginning] = useState('200');
  const [purchased, setPurchased] = useState('500');
  const [sold, setSold] = useState('520');
  const [counted, setCounted] = useState('170');
  const [cost, setCost] = useState('8');
  const r = comparePerpetualPeriodic({ beginningUnits: num(beginning), purchasedUnits: num(purchased), soldUnits: num(sold), countedUnits: num(counted), unitCost: num(cost) });

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">One period, two systems</p>
        <div className="mt-5 space-y-5">
          <NumberField id={`${id}-beg`} label="Beginning inventory" value={beginning} onChange={setBeginning} suffix="units" />
          <NumberField id={`${id}-pur`} label="Units purchased in the period" value={purchased} onChange={setPurchased} suffix="units" />
          <NumberField id={`${id}-sold`} label="Units recorded as sold" value={sold} onChange={setSold} suffix="units" />
          <NumberField id={`${id}-count`} label="Units found at the period-end count" value={counted} onChange={setCounted} suffix="units" />
          <NumberField id={`${id}-cost`} label="Cost per unit" value={cost} onChange={setCost} prefix="$" suffix="per unit" />
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The starting numbers are example values, not Spark data. Replace them with your own.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        {r ? (
          <>
            <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Perpetual</p>
              <p className="mt-2 text-sm text-white/70">Book balance {units(r.perpetual.bookUnits)}. Cost of goods sold {usd(r.perpetual.cogs)}.</p>
              <p className="mt-2 text-2xl font-bold">{r.perpetual.shrinkUnits === 0 ? 'Count matches the books' : r.perpetual.shrinkUnits > 0 ? `${units(r.perpetual.shrinkUnits)} missing (${usd(r.perpetual.shrinkCost)})` : `${units(-r.perpetual.shrinkUnits)} over the books`}</p>
              <p className="mt-1 text-xs text-white/50">Shown separately, so you can look for why.</p>
            </div>
            <div className="rounded-3xl border border-violet-300/20 bg-violet-300/[0.05] p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-violet-300">Periodic</p>
              <p className="mt-2 text-sm text-white/70">{units(r.availableUnits)} available − {units(r.availableUnits - r.periodic.impliedUnitsOut)} counted = {units(r.periodic.impliedUnitsOut)} treated as sold.</p>
              <p className="mt-2 text-2xl font-bold">Cost of goods sold {usd(r.periodic.cogs)}</p>
              <p className="mt-1 text-xs text-white/50">{r.perpetual.shrinkUnits === 0 ? 'Same as perpetual, because nothing went missing.' : 'Any gap is folded into cost of goods sold and cannot be seen.'}</p>
            </div>
            <p className="text-xs leading-5 text-white/45">Ending inventory is {usd(r.perpetual.endingInventory)} under both, because both use the count. One unit cost keeps this about the systems; see the FIFO calculator for costing methods.</p>
          </>
        ) : (
          <div className="rounded-3xl border border-amber-300/20 bg-amber-300/[0.05] p-6 text-sm leading-6 text-amber-100">Enter whole numbers of units. Units sold and units counted can't be more than beginning inventory plus purchases.</div>
        )}
      </div>
    </div>
  );
}

export function PerpetualVsPeriodicInventoryPage() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <article>
          <header className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32">
            <div className="absolute inset-0 dot-grid opacity-25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_50%_-5%,rgba(6,182,212,0.15),transparent_65%)]" />
            <ScrollReveal className="relative z-10 mx-auto max-w-[960px] text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs text-cyan-200"><Scale className="h-4 w-4" aria-hidden="true" /> Guide and calculator</div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Perpetual vs periodic inventory
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">how the two systems differ</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">A perpetual inventory system updates stock with every movement. A periodic system only knows after a count. Enter one period below to see what each one reports.</p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28"><div className="mx-auto max-w-[1120px]"><SystemsCalculator /></div></section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Side by side</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Perpetual and periodic inventory systems compared</h2>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Perpetual: on hand = previous balance + receipts − shipments ± adjustments<br />Periodic: COGS = beginning inventory + purchases − ending inventory (counted)</p>
              </ScrollReveal>
              <ScrollReveal className="mt-10 overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#090d15]">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="text-xs text-white/45"><tr><th scope="col" className="px-4 py-3 font-medium" /><th scope="col" className="px-4 py-3 font-medium text-cyan-300">Perpetual</th><th scope="col" className="px-4 py-3 font-medium text-violet-300">Periodic</th></tr></thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {rows.map(([label, perpetual, periodic]) => <tr key={label}><th scope="row" className="px-4 py-3 font-semibold">{label}</th><td className="px-4 py-3 text-white/70">{perpetual}</td><td className="px-4 py-3 text-white/70">{periodic}</td></tr>)}
                  </tbody>
                </table>
              </ScrollReveal>
              <ScrollReveal className="mt-10 grid gap-6 md:grid-cols-2">
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Periodic example (illustrative numbers)</p>
                  <p className="mt-4 text-sm leading-7 text-white/75">200 units on hand at $8, 500 bought, 170 counted at the end. COGS = (200 + 500 − 170) × $8 = $4,240. The 10 units that went missing are in that number.</p>
                </div>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Perpetual example (same period)</p>
                  <p className="mt-4 text-sm leading-7 text-white/75">520 sales recorded: COGS $4,160 and a book balance of 180. The count finds 170, so $80 of shrinkage shows up on its own. See the <Link to="/inventory-shrinkage-calculator/" className={link}>shrinkage calculator</Link>.</p>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Perpetual, without the bookkeeping</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How a perpetual system keeps its balance</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A perpetual system is only as good as the movements it records. <Link to="/features/inventory/" className={link}>Spark Inventory</Link> records them as part of the work, and <Link to="/cycle-counting/" className={link}>cycle counting</Link> checks them.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={60} className="mt-10 grid gap-4 md:grid-cols-2">
                {sparkCards.map(({ Icon, title, body }, index) => (
                  <RevealItem key={title} index={index}>
                    <article className="h-full rounded-3xl border border-violet-300/15 bg-violet-300/[0.03] p-6"><Icon className="h-5 w-5 text-violet-300" aria-hidden="true" /><h3 className="mt-6 text-lg font-semibold">{title}</h3><p className="mt-3 text-sm leading-6 text-[#8b95a8]">{body}</p></article>
                  </RevealItem>
                ))}
              </ScrollReveal>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.65fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Inventory systems FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Perpetual and periodic inventory questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Working out the period's numbers? Use the <Link to="/ending-inventory-calculator/" className={link}>ending inventory calculator</Link>. More tools on the <Link to="/tools/" className={link}>free tools page</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {systemFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $150K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Know what is on the shelf before you count it</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into monthly reorder recommendations, from a running stock balance, not last quarter's count.</p>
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
