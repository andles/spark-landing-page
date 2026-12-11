import { useId, useState } from 'react';
import { ArrowRight, BellRing, Calculator, CalendarClock, CircleCheck, Gauge, Settings2, Sparkles, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculateLeadTime, leadTimeFaqs, leadTimeStages, summarizeLeadTimes } from '../content/leadTime';

type Field = 'processingDays' | 'productionDays' | 'transitDays' | 'receivingDays' | 'dailySales';
const fields: { name: Field; label: string; hint: string; suffix: string }[] = [
  { name: 'processingDays', label: 'Order processing', hint: 'PO sent to order confirmed, including your approvals.', suffix: 'days' },
  { name: 'productionDays', label: 'Production or picking', hint: 'Time to make or pick the goods.', suffix: 'days' },
  { name: 'transitDays', label: 'Transit', hint: 'Supplier dock to yours, customs included.', suffix: 'days' },
  { name: 'receivingDays', label: 'Receiving', hint: 'Check in, inspect and put away.', suffix: 'days' },
  { name: 'dailySales', label: 'Average daily sales', hint: 'Optional. Shows the stock you need to cover the wait.', suffix: 'units/day' },
];

// Every card describes behavior already shipped in the Spark monorepo
// (SupplierPerformance: measured lead time mean and standard deviation from
// completed purchase orders, promised-versus-actual reliability; replenishment
// defaults per item group or workspace in the lead-time cascade; reorder
// recommendations timed on those lead times); keep it that way when editing.
const sparkCards = [
  { Icon: Gauge, title: 'Measured, not guessed', body: 'Spark works out each supplier’s lead time from your completed purchase orders, with the average and the spread between orders.' },
  { Icon: Truck, title: 'Promised against actual', body: 'Spark compares the dates suppliers promise with the day the goods arrive, so you can see who is reliable.' },
  { Icon: Settings2, title: 'Defaults until there is history', body: 'Set a default lead time for an item group or your whole workspace. Spark uses it until a supplier’s own orders take over.' },
  { Icon: BellRing, title: 'Reorders timed to the lead time', body: 'Reorder recommendations use each supplier’s lead time, so an item from a slow supplier is flagged sooner than one from a fast one.' },
];

const days = (value: number) => `${value.toLocaleString('en-US', { maximumFractionDigits: 1 })} ${value === 1 ? 'day' : 'days'}`;
const units = (value: number) => Math.ceil(value).toLocaleString('en-US');
const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' });
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';

// Example values only. The page says so next to the inputs.
const example: Record<Field, string> = { processingDays: '2', productionDays: '10', transitDays: '6', receivingDays: '2', dailySales: '15' };
const exampleHistory = ['18', '20', '22', '24', '16'];

function LeadTimeCalculator() {
  const id = useId();
  const [values, setValues] = useState(example);
  const [orderDate, setOrderDate] = useState('');
  const toNumber = (v: string) => (v === '' ? Number.NaN : Number(v));
  const outcome = calculateLeadTime({
    processingDays: toNumber(values.processingDays),
    productionDays: toNumber(values.productionDays),
    transitDays: toNumber(values.transitDays),
    receivingDays: toNumber(values.receivingDays),
    dailySales: toNumber(values.dailySales),
    orderDate,
  });
  const result = outcome.ok ? outcome.result : null;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Your order, stage by stage</p>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          {fields.map((f) => (
            <NumberField key={f.name} id={`${id}-${f.name}`} label={f.label} hint={f.hint} value={values[f.name]} onChange={(v) => setValues((current) => ({ ...current, [f.name]: v }))} suffix={f.suffix} />
          ))}
          <label htmlFor={`${id}-date`} className="block">
            <span className="text-sm font-medium text-white/85">Order date</span>
            <input id={`${id}-date`} type="date" value={orderDate} onChange={(event) => setOrderDate(event.target.value)} className="mt-2 w-full rounded-xl border border-white/[0.1] bg-[#06080d] px-4 py-3 text-base text-white outline-none [color-scheme:dark] focus:border-cyan-300/50" />
            <span className="mt-1.5 block text-xs leading-5 text-white/40">Optional. Shows the day the goods should be on the shelf.</span>
          </label>
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The starting numbers are example values, not Spark data. Replace them with your supplier’s.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6 sm:p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Total lead time</p>
          {result ? (
            <>
              <p className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">{days(result.totalDays)}</p>
              <p className="mt-3 text-sm text-white/65">From placing the order to stock you can sell.</p>
            </>
          ) : (
            <p className="mt-3 text-sm leading-6 text-white/60">{!outcome.ok && outcome.reason === 'negative' ? 'Days cannot be negative. Fix the stage marked below zero.' : 'Enter the days for at least one stage to see the lead time.'}</p>
          )}
        </div>
        {result && (
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-5">
              <p className="text-xs text-white/50">Lead time demand</p>
              <p className="mt-2 text-2xl font-semibold">{result.leadTimeDemand === null ? 'n/a' : `${units(result.leadTimeDemand)} units`}</p>
              <p className="mt-1 text-xs text-white/40">Sold while you wait</p>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-5">
              <p className="text-xs text-white/50">On the shelf by</p>
              <p className="mt-2 text-2xl font-semibold">{result.arrivalDate ? longDate(result.arrivalDate) : 'n/a'}</p>
              <p className="mt-1 text-xs text-white/40">{result.arrivalDate ? 'Calendar days from the order date' : 'Add an order date'}</p>
            </div>
          </div>
        )}
        <p className="text-xs leading-5 text-white/45">Lead time = processing + production + transit + receiving. Lead time demand = lead time × average daily sales.</p>
      </div>
    </div>
  );
}

function LeadTimeHistoryCalculator() {
  const id = useId();
  const [history, setHistory] = useState(exampleHistory);
  const summary = summarizeLeadTimes(history.map((v) => (v === '' ? Number.NaN : Number(v))));

  return (
    <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Actual lead times of past orders</p>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {history.map((value, index) => (
            <NumberField key={index} id={`${id}-order-${index}`} label={`Order ${index + 1}`} value={value} onChange={(v) => setHistory((current) => current.map((item, i) => (i === index ? v : item)))} suffix="days" />
          ))}
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">Example values. For each order, count the days from the order date to the day the goods were received.</p>
      </div>
      <div className="grid min-w-0 grid-cols-2 gap-4 self-start" aria-live="polite">
        {[
          { label: 'Average lead time', value: summary ? days(summary.average) : 'n/a' },
          { label: 'Spread (std. deviation)', value: summary?.stdDev != null ? days(summary.stdDev) : 'n/a' },
          { label: 'Shortest', value: summary ? days(summary.shortest) : 'n/a' },
          { label: 'Longest', value: summary ? days(summary.longest) : 'n/a' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-5">
            <p className="text-xs text-white/50">{stat.label}</p>
            <p className="mt-2 text-2xl font-semibold">{stat.value}</p>
          </div>
        ))}
        <p className="col-span-2 text-xs leading-5 text-white/45">Plan on the average and cover the spread with <Link to="/safety-stock-calculator/" className={link}>safety stock</Link>. The wider the spread, the more you need.</p>
      </div>
    </div>
  );
}

export function LeadTimeCalculatorPage() {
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
                Lead time calculator
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">for purchase orders and suppliers</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Add up the days from purchase order to shelf, see how much stock you sell while you wait, and get the day an order should arrive. Then measure a supplier’s real lead time from past orders.
              </p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-16 md:px-8 lg:pb-20">
            <div className="mx-auto max-w-[1120px]"><LeadTimeCalculator /></div>
          </section>

          <section className="px-6 pb-20 md:px-8 lg:pb-28">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="mb-8 max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">From your order history</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Measure a supplier’s average lead time</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">What a supplier quotes and what actually happens are often different. Enter the real lead times of recent orders to see the average and how much they vary.</p>
              </ScrollReveal>
              <LeadTimeHistoryCalculator />
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">The formula</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to calculate lead time</h2>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Lead time = processing + production + transit + receiving<br /><br />Lead time demand = lead time × average daily sales<br />Reorder point = lead time demand + safety stock</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Lead time is the input that turns sales into a reorder point. Take the result to the <Link to="/reorder-point-calculator/" className={link}>reorder point calculator</Link>, and read the <Link to="/blog/inventory-lead-time-guide/" className={link}>inventory lead time guide</Link> for how to plan around it.</p>
              </ScrollReveal>
              <ScrollReveal>
                <ol className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {leadTimeStages.map((stage, index) => (
                    <li key={stage.name} className="flex gap-4 p-5">
                      <span className="font-mono text-xs text-cyan-300">{String(index + 1).padStart(2, '0')}</span>
                      <div><p className="text-sm font-semibold">{stage.name}</p><p className="mt-1 text-sm leading-6 text-[#8b95a8]">{stage.why}</p></div>
                    </li>
                  ))}
                </ol>
                <div className="mt-5 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Worked example (illustrative numbers)</p>
                  <p className="mt-3 text-sm leading-7 text-white/75">2 days processing + 10 days production + 6 days transit + 2 days receiving = a 20-day lead time. Selling 15 units a day, you sell 300 units before the order arrives, so reorder while you still have at least 300 on hand, plus safety stock.</p>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the spreadsheet</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Lead times that update themselves</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A lead time typed into a spreadsheet goes stale the first time a supplier slips. <Link to="/features/purchasing/" className={link}>Spark Inventory purchasing</Link> keeps it current from your own orders.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Lead time FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Lead time questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]"><CalendarClock className="mr-1.5 inline h-4 w-4 text-cyan-300" aria-hidden="true" />Setting lead times per supplier? See <Link to="/blog/set-supplier-lead-times/" className={link}>how to set supplier lead times</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {leadTimeFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $250K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Reorder in time, every time</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into live reorder recommendations and draft purchase orders timed to each supplier’s lead time.</p>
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
