import { useId, useState } from 'react';
import { ArrowRight, Calculator, CircleCheck, Hourglass, LineChart, PackageSearch, Sparkles, Warehouse } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculateDio, dioFaqs, dioLevers } from '../content/daysInventoryOutstanding';

const periods = [
  { days: 365, label: 'Year' },
  { days: 91, label: 'Quarter' },
  { days: 30, label: 'Month' },
] as const;

// Every card describes behavior already shipped in the Spark monorepo
// (Velocity days on hand per SKU and warehouse from the Demand ESP planning
// rate; portfolio health excess band at 180 days of supply by default; dead
// stock flag; monthly carrying cost on excess stock); keep it that way.
const sparkCards = [
  { Icon: Warehouse, title: 'Days on hand for every SKU', body: 'Spark shows how many days each SKU’s stock will last in each warehouse, so one total DIO cannot hide the items that drag it up.' },
  { Icon: LineChart, title: 'Looks forward, not back', body: 'Days on hand divides available stock by the higher of the Demand ESP forecast and recent sales, instead of last period’s cost of goods sold.' },
  { Icon: PackageSearch, title: 'Excess and dead stock named', body: 'Stock beyond 180 days of supply counts as excess by default, and units with no demand at all are flagged as dead stock by item.' },
  { Icon: Hourglass, title: 'A price on slow stock', body: 'Excess stock is priced as a monthly carrying cost, so you can see what a long DIO costs you in dollars.' },
];

type Field = 'beginningInventory' | 'endingInventory' | 'costOfGoodsSold' | 'revenue' | 'accountsReceivable' | 'accountsPayable';

// Example values only. The page says so next to the inputs.
const example: Record<Field, string> = { beginningInventory: '120000', endingInventory: '80000', costOfGoodsSold: '600000', revenue: '1000000', accountsReceivable: '82000', accountsPayable: '49000' };

const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const days = (value: number) => `${value.toLocaleString('en-US', { maximumFractionDigits: 1 })} days`;

function DioCalculator() {
  const id = useId();
  const [periodDays, setPeriodDays] = useState<number>(365);
  const [values, setValues] = useState(example);
  const set = (name: Field) => (value: string) => setValues((current) => ({ ...current, [name]: value }));
  const num = (name: Field) => (values[name] === '' ? undefined : Number(values[name]));
  const result = calculateDio({
    periodDays,
    beginningInventory: num('beginningInventory') ?? Number.NaN,
    endingInventory: num('endingInventory') ?? Number.NaN,
    costOfGoodsSold: num('costOfGoodsSold') ?? Number.NaN,
    revenue: num('revenue'),
    accountsReceivable: num('accountsReceivable'),
    accountsPayable: num('accountsPayable'),
  });
  const periodLabel = periods.find((p) => p.days === periodDays)?.label.toLowerCase() ?? 'period';

  const stats = result
    ? [
        { label: 'Inventory turnover', value: `${result.turnover.toLocaleString('en-US', { maximumFractionDigits: 2 })} turns` },
        { label: 'Average inventory', value: result.averageInventory.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }) },
        ...(result.dso !== undefined ? [{ label: 'Days sales outstanding', value: days(result.dso) }] : []),
        ...(result.dpo !== undefined ? [{ label: 'Days payables outstanding', value: days(result.dpo) }] : []),
      ]
    : [];

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <fieldset>
          <legend className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Period</legend>
          <div className="mt-4 grid grid-cols-3 gap-2" role="radiogroup">
            {periods.map((p) => (
              <button key={p.days} type="button" role="radio" aria-checked={periodDays === p.days} onClick={() => setPeriodDays(p.days)} className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${periodDays === p.days ? 'border-cyan-300/60 bg-cyan-300/[0.1] text-white' : 'border-white/[0.1] bg-white/[0.02] text-white/60 hover:text-white'}`}>
                {p.label}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <NumberField id={`${id}-begin`} label="Inventory at the start" hint="Stock value at cost on the first day. Leave blank to use ending inventory only." value={values.beginningInventory} onChange={set('beginningInventory')} prefix="$" suffix="at cost" />
          <NumberField id={`${id}-end`} label="Inventory at the end" hint="Stock value at cost on the last day." value={values.endingInventory} onChange={set('endingInventory')} prefix="$" suffix="at cost" />
          <div className="sm:col-span-2">
            <NumberField id={`${id}-cogs`} label={`Cost of goods sold this ${periodLabel}`} hint="What the goods you sold cost you, not their sale price." value={values.costOfGoodsSold} onChange={set('costOfGoodsSold')} prefix="$" suffix="at cost" />
          </div>
        </div>
        <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Optional: cash conversion cycle</p>
        <div className="mt-4 grid gap-5 sm:grid-cols-3">
          <NumberField id={`${id}-rev`} label={`Revenue this ${periodLabel}`} value={values.revenue} onChange={set('revenue')} prefix="$" suffix="sales" />
          <NumberField id={`${id}-ar`} label="Accounts receivable" hint="Owed to you by customers." value={values.accountsReceivable} onChange={set('accountsReceivable')} prefix="$" suffix="owed in" />
          <NumberField id={`${id}-ap`} label="Accounts payable" hint="Owed by you to suppliers." value={values.accountsPayable} onChange={set('accountsPayable')} prefix="$" suffix="owed out" />
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The starting numbers are example values, not Spark data. Replace them with your own.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6 sm:p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Days inventory outstanding</p>
          {result ? (
            <>
              <p className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">{result.dio.toLocaleString('en-US', { maximumFractionDigits: 1 })}<span className="ml-2 text-lg font-medium text-white/50">days</span></p>
              <p className="mt-4 text-sm text-white/60">Stock sits about <span className="font-semibold text-white">{Math.round(result.dio)} days</span> on average before it sells.</p>
            </>
          ) : (
            <p className="mt-3 text-sm leading-6 text-white/60">Enter an inventory value and cost of goods sold to see your DIO.</p>
          )}
        </div>
        {result?.cashConversionCycle !== undefined && (
          <div className="rounded-2xl border border-violet-300/20 bg-violet-300/[0.05] p-5">
            <p className="text-xs text-white/50">Cash conversion cycle</p>
            <p className="mt-2 text-3xl font-semibold">{days(result.cashConversionCycle)}</p>
            <p className="mt-2 text-xs leading-5 text-white/50">{Math.round(result.dio)} DIO + {Math.round(result.dso ?? 0)} DSO − {Math.round(result.dpo ?? 0)} DPO. Cash is tied up this long between paying suppliers and getting paid.</p>
          </div>
        )}
        {result && (
          <div className="grid grid-cols-2 gap-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-5">
                <p className="text-xs text-white/50">{stat.label}</p>
                <p className="mt-2 text-xl font-semibold">{stat.value}</p>
              </div>
            ))}
          </div>
        )}
        <p className="text-xs leading-5 text-white/45">DIO = average inventory ÷ cost of goods sold × days in the period.</p>
      </div>
    </div>
  );
}

export function DaysInventoryOutstandingCalculatorPage() {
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
                Days inventory outstanding calculator
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">DIO and the cash conversion cycle</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Enter your inventory and cost of goods sold to see how many days stock sits before it sells. Add receivables and payables to get your cash conversion cycle.
              </p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28">
            <div className="mx-auto max-w-[1120px]"><DioCalculator /></div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">The DIO formula</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to calculate days inventory outstanding</h2>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">DIO = average inventory ÷ COGS × days<br /><br />DSO = accounts receivable ÷ revenue × days<br />DPO = accounts payable ÷ COGS × days<br /><br />Cash conversion cycle = DIO + DSO − DPO</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">DIO is inventory turnover turned into days: 365 ÷ turns. See the ratio itself with the <Link to="/inventory-turnover-calculator/" className={link}>inventory turnover calculator</Link>, and what slow stock costs to hold with the <Link to="/inventory-carrying-cost-calculator/" className={link}>carrying cost calculator</Link>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Worked example (illustrative numbers)</p>
                  <ol className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">1. Average inventory.</span> (120,000 + 80,000) ÷ 2 = $100,000 at cost.</li>
                    <li><span className="font-semibold text-white">2. DIO.</span> Cost of goods sold for the year is $600,000: 100,000 ÷ 600,000 × 365 ≈ 61 days.</li>
                    <li><span className="font-semibold text-white">3. DSO and DPO.</span> $82,000 receivable on $1,000,000 of sales ≈ 30 days. $49,000 payable on $600,000 of COGS ≈ 30 days.</li>
                    <li><span className="font-semibold text-white">4. Cash conversion cycle.</span> 61 + 30 − 30 ≈ 61 days between paying for stock and getting the cash back.</li>
                  </ol>
                  <p className="mt-5 text-xs leading-5 text-white/45">Cutting DIO by 10 days here frees about 10 ÷ 365 × $600,000 ≈ $16,400 of cash that was sitting on shelves.</p>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Lower your DIO</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Five ways to reduce days inventory outstanding</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Cut DIO by buying smarter, not by starving the shelf. Keep enough to cover demand over the lead time: the <Link to="/safety-stock-calculator/" className={link}>safety stock calculator</Link> shows how much. Stock that stopped selling is <Link to="/blog/what-is-dead-stock/" className={link}>dead stock</Link>, and it is the fastest DIO to cut.</p>
              </ScrollReveal>
              <ScrollReveal>
                <ol className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {dioLevers.map((lever, index) => (
                    <li key={lever.name} className="flex gap-4 p-5">
                      <span className="font-mono text-xs text-cyan-300">{String(index + 1).padStart(2, '0')}</span>
                      <div><p className="text-sm font-semibold">{lever.name}</p><p className="mt-1 text-sm leading-6 text-[#8b95a8]">{lever.why}</p></div>
                    </li>
                  ))}
                </ol>
              </ScrollReveal>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the ratio</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Days of inventory for every SKU</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">One DIO for the whole business tells you something is slow, not what. <Link to="/demand-forecasting-software/" className={link}>Spark Inventory’s demand forecasting</Link> shows it item by item.</p>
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

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.65fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">DIO FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Days inventory outstanding questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Planning forward in weeks instead? Use the <Link to="/weeks-of-supply-calculator/" className={link}>weeks of supply calculator</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {dioFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="border-t border-white/[0.06] px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $250K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Fewer days on the shelf, fewer stockouts</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into live reorder recommendations and draft purchase orders, so you buy what sells and less sits waiting.</p>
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
