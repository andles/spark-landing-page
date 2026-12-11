import { useId, useState } from 'react';
import { ArrowRight, Calculator, CircleCheck, PackageCheck, ShieldCheck, Sparkles, Timer, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculateFillRate, fillRateFaqs, fillRateKinds, type FillRateOutcome } from '../content/fillRate';

type Level = 'units' | 'lines' | 'orders';
const levels: { key: Level; title: string; ordered: string; filled: string; unit: string }[] = [
  { key: 'units', title: 'Unit fill rate', ordered: 'Units ordered', filled: 'Units shipped on the first shipment', unit: 'units' },
  { key: 'lines', title: 'Line fill rate', ordered: 'Order lines', filled: 'Lines shipped complete', unit: 'lines' },
  { key: 'orders', title: 'Order fill rate', ordered: 'Orders', filled: 'Orders shipped complete', unit: 'orders' },
];

// Every card describes behavior already shipped in the Spark monorepo
// (SalesOrderItem QuantityShipped and QuantityBackOrdered; reorder points with
// safety stock from sales history and the lead-time cascade; PO receiving with
// short lines flagged); keep it that way when editing. Spark does not report a
// fill rate itself, so no card may say it does.
const sparkCards = [
  { Icon: PackageCheck, title: 'Backorders you can see', body: 'Each sales order line records what was ordered, what shipped and what is backordered, so short shipments do not hide.' },
  { Icon: ShieldCheck, title: 'Safety stock where it counts', body: 'Reorder points include safety stock worked out from each item’s sales history and its supplier’s lead time.' },
  { Icon: Timer, title: 'Reorders on time', body: 'Monthly reorder recommendations flag items before they run short, timed to how long each supplier takes.' },
  { Icon: Truck, title: 'Short supplier deliveries flagged', body: 'Receive purchase orders line by line on the web or by scanning. Short deliveries are flagged before they become short customer orders.' },
];

const pct = (value: number) => `${value.toLocaleString('en-US', { maximumFractionDigits: 1 })}%`;
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';

// Example values only. The page says so next to the inputs.
const example: Record<Level, { ordered: string; filled: string }> = {
  units: { ordered: '1200', filled: '1140' },
  lines: { ordered: '300', filled: '279' },
  orders: { ordered: '100', filled: '88' },
};

function message(outcome: FillRateOutcome) {
  if (outcome.ok) return '';
  if (outcome.reason === 'blank') return 'Optional. Leave blank to skip.';
  if (outcome.reason === 'more-filled') return 'Shipped complete cannot be more than ordered.';
  return 'Enter both numbers, with the ordered count above zero.';
}

function FillRateCalculator() {
  const id = useId();
  const [values, setValues] = useState(example);
  const toNumber = (v: string) => (v === '' ? Number.NaN : Number(v));
  const results = levels.map((level) => ({ level, outcome: calculateFillRate({ ordered: toNumber(values[level.key].ordered), filled: toNumber(values[level.key].filled) }) }));
  const set = (key: Level, field: 'ordered' | 'filled') => (v: string) => setValues((current) => ({ ...current, [key]: { ...current[key], [field]: v } }));

  return (
    <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Last month’s orders</p>
        <div className="mt-4 space-y-6">
          {levels.map((level) => (
            <fieldset key={level.key} className="min-w-0">
              <legend className="text-sm font-semibold text-white">{level.title}</legend>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <NumberField id={`${id}-${level.key}-o`} label={level.ordered} value={values[level.key].ordered} onChange={set(level.key, 'ordered')} suffix={level.unit} />
                <NumberField id={`${id}-${level.key}-f`} label={level.filled} value={values[level.key].filled} onChange={set(level.key, 'filled')} suffix={level.unit} />
              </div>
            </fieldset>
          ))}
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The starting numbers are example values, not Spark data. Fill in any one level, or all three.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        {results.map(({ level, outcome }, index) => (
          <div key={level.key} className={index === 0 ? 'rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6 sm:p-8' : 'rounded-2xl border border-white/[0.08] bg-[#090d15] p-5'}>
            <p className={index === 0 ? 'font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300' : 'text-xs text-white/50'}>{level.title}</p>
            {outcome.ok ? (
              <>
                <p className={index === 0 ? 'mt-3 text-5xl font-bold tracking-tight sm:text-6xl' : 'mt-2 text-3xl font-semibold'}>{pct(outcome.rate)}</p>
                <p className="mt-2 text-sm text-white/60">{outcome.short === 0 ? `Every ${level.unit === 'units' ? 'unit' : level.unit.slice(0, -1)} shipped complete.` : `${outcome.short.toLocaleString('en-US')} ${level.unit} short or backordered.`}</p>
              </>
            ) : (
              <p className="mt-2 text-sm leading-6 text-white/55">{message(outcome)}</p>
            )}
          </div>
        ))}
        <p className="text-xs leading-5 text-white/45">Fill rate = shipped complete on the first shipment ÷ ordered × 100. Order fill rate is normally the lowest of the three.</p>
      </div>
    </div>
  );
}

export function FillRateCalculatorPage() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <article>
          <header className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32">
            <div className="absolute inset-0 dot-grid opacity-25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_50%_-5%,rgba(6,182,212,0.15),transparent_65%)]" />
            <ScrollReveal className="relative z-10 mx-auto max-w-[960px] text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs text-cyan-200">
                <Calculator className="h-4 w-4" aria-hidden="true" /> Free inventory tool
              </div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Fill rate calculator
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">unit, line and order fill rate</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Enter what customers ordered and what shipped complete on the first shipment. See your unit, line and order fill rate side by side, and how many fell short.
              </p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28">
            <div className="mx-auto max-w-[1120px]"><FillRateCalculator /></div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">The formula</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to calculate fill rate</h2>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Unit fill rate = units shipped ÷ units ordered × 100<br />Line fill rate = lines complete ÷ lines ordered × 100<br />Order fill rate = orders complete ÷ orders × 100</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Count only what went out on the first shipment. A backorder that ships next week still kept the customer waiting. Most misses trace back to stock that ran out before the reorder arrived: see the <Link to="/safety-stock-calculator/" className={link}>safety stock calculator</Link> and the <Link to="/reorder-point-calculator/" className={link}>reorder point calculator</Link>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <ol className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {fillRateKinds.map((kind, index) => (
                    <li key={kind.name} className="flex gap-4 p-5">
                      <span className="font-mono text-xs text-cyan-300">{String(index + 1).padStart(2, '0')}</span>
                      <div><p className="text-sm font-semibold">{kind.name}</p><p className="mt-1 text-sm leading-6 text-[#8b95a8]">{kind.why}</p></div>
                    </li>
                  ))}
                </ol>
                <div className="mt-5 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Worked example (illustrative numbers)</p>
                  <p className="mt-3 text-sm leading-7 text-white/75">Customers ordered 1,200 units on 300 lines across 100 orders. 1,140 units shipped on the first shipment (95%), 279 lines shipped complete (93%) and 88 orders shipped with nothing backordered (88%). The same month looks very different depending on which one you report.</p>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Raise it</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Fewer backorders start with the reorder</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A fill rate tells you how often you let customers down. <Link to="/features/purchasing/" className={link}>Spark Inventory purchasing</Link> works on the cause: stock that was not there when the order came in.</p>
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

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.65fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Fill rate FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Fill rate questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Ship partial orders with a clear backorder line using the free <Link to="/packing-slip-template/" className={link}>packing slip template</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {fillRateFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $250K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Ship complete more often</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into live reorder recommendations and draft purchase orders, so stock is on the shelf when orders come in.</p>
              <ul className="mx-auto mt-6 flex max-w-xl flex-col gap-2 text-left text-sm text-white/70 sm:items-center">
                {['Free under $250K: full platform, Demand ESP forecasts, and draft POs with starter Sparki', 'Unlimited users, SKUs, and warehouses on every plan', 'Paid (from $149/mo): full Sparki AI, Text with Sparki, and 14-day free trial'].map((item) => <li key={item} className="flex items-center gap-3"><CircleCheck className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />{item}</li>)}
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
