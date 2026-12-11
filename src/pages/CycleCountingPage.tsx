import { useId, useState } from 'react';
import { ArrowRight, CalendarCheck, CircleCheck, ClipboardCheck, Download, ScanLine, Sparkles, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { cycleCountingFaqs, cycleCountingSteps, inventoryAccuracy, planCycleCounts } from '../content/cycleCounting';
import { INVENTORY_TEMPLATE_XLSX } from '../content/inventoryTemplate';

// Every card describes behavior already shipped in the Spark monorepo or
// already claimed on /features/warehousing/ and /features/mobile/ (cycle
// counts by location, category or ABC class; scan counts by bin; adjustments
// with a reason); keep it that way when editing.
const sparkCards = [
  { Icon: CalendarCheck, title: 'Counts on a schedule', body: 'Schedule cycle counts by location, category or ABC class, so each day’s list is ready without building it by hand.' },
  { Icon: ScanLine, title: 'Count by scanning', body: 'Counters scan the bin and the item on the Spark mobile app and set the on-hand quantity by location, with lot and serial details for tracked items.' },
  { Icon: ClipboardCheck, title: 'Adjustments with a reason', body: 'Every adjustment records the reason and who made it, and stock on hand and inventory value update straight away.' },
  { Icon: Target, title: 'Reorders from corrected stock', body: 'Reorder recommendations net the Demand ESP forecast against the corrected stock, so a fixed miscount does not turn into a stockout or an extra order.' },
];

const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const fmt = (n: number, digits = 0) => n.toLocaleString('en-US', { maximumFractionDigits: digits });

// Example values only. The page says so next to the inputs.
const example = { aSkus: '100', aCounts: '12', bSkus: '150', bCounts: '4', cSkus: '250', cCounts: '2', days: '250', counted: '200', matched: '188' };
type Field = keyof typeof example;

function CycleCountPlanner() {
  const id = useId();
  const [v, setV] = useState(example);
  const set = (name: Field) => (value: string) => setV((current) => ({ ...current, [name]: value }));
  const n = (name: Field) => (v[name] === '' ? 0 : Number(v[name]));

  const plan = planCycleCounts({
    a: { skus: n('aSkus'), countsPerYear: n('aCounts') },
    b: { skus: n('bSkus'), countsPerYear: n('bCounts') },
    c: { skus: n('cSkus'), countsPerYear: n('cCounts') },
    countingDays: n('days'),
  });
  const accuracy = inventoryAccuracy(n('counted'), n('matched'));

  const classes: { key: 'a' | 'b' | 'c'; label: string; hint: string }[] = [
    { key: 'a', label: 'A items', hint: 'The few SKUs with most of the sales value.' },
    { key: 'b', label: 'B items', hint: 'The middle group.' },
    { key: 'c', label: 'C items', hint: 'The many low-value SKUs.' },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Cycle count planner</p>
        <div className="mt-5 space-y-5">
          {classes.map((cls) => (
            <fieldset key={cls.key} className="grid gap-4 sm:grid-cols-2">
              <legend className="mb-2 text-sm font-semibold text-white">{cls.label} <span className="font-normal text-white/45">{cls.hint}</span></legend>
              <NumberField id={`${id}-${cls.key}-skus`} label="Number of SKUs" value={v[`${cls.key}Skus` as Field]} onChange={set(`${cls.key}Skus` as Field)} suffix="SKUs" />
              <NumberField id={`${id}-${cls.key}-counts`} label="Counts a year" value={v[`${cls.key}Counts` as Field]} onChange={set(`${cls.key}Counts` as Field)} suffix="per SKU" />
            </fieldset>
          ))}
          <NumberField id={`${id}-days`} label="Counting days a year" hint="About 250 for a five-day week." value={v.days} onChange={set('days')} suffix="days" />
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The starting numbers are example values, not Spark data. Replace them with your own.</p>
      </div>

      <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6 sm:p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Count each day</p>
          {plan ? (
            <>
              <p className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">{fmt(Math.ceil(plan.perDay))}<span className="ml-2 text-lg font-medium text-white/50">SKUs</span></p>
              <p className="mt-4 text-sm text-white/60">{fmt(plan.countsPerYear.total)} SKU counts a year across {fmt(plan.totalSkus)} SKUs, about {fmt(plan.perWeek, 0)} a week.</p>
            </>
          ) : (
            <p className="mt-3 text-sm leading-6 text-white/60">Enter at least one class with SKUs and counts, and counting days above zero.</p>
          )}
        </div>
        {plan && (
          <div className="grid grid-cols-3 gap-3">
            {(['a', 'b', 'c'] as const).map((key) => (
              <div key={key} className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-4">
                <p className="text-xs text-white/50">{key.toUpperCase()} counts a year</p>
                <p className="mt-2 text-xl font-semibold">{fmt(plan.countsPerYear[key])}</p>
              </div>
            ))}
          </div>
        )}
        <div className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-5">
          <p className="text-sm font-semibold">Inventory accuracy</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <NumberField id={`${id}-counted`} label="SKUs counted" value={v.counted} onChange={set('counted')} suffix="SKUs" />
            <NumberField id={`${id}-matched`} label="Within tolerance" value={v.matched} onChange={set('matched')} suffix="SKUs" />
          </div>
          <p className="mt-3 text-2xl font-semibold">{accuracy === null ? 'Enter SKUs counted' : `${fmt(accuracy, 1)}%`}</p>
        </div>
      </div>
    </div>
  );
}

export function CycleCountingPage() {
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
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" /> Guide and free planner
              </div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Cycle counting
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">how to count inventory without shutting down</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Cycle counting means counting a few items every day on a schedule instead of everything once a year. Plan yours below: enter your SKUs by ABC class and see how many to count each day.
              </p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28">
            <div className="mx-auto max-w-[1120px]"><CycleCountPlanner /></div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">The cycle count process</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to set up cycle counting in 6 steps</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">You need a list of SKUs with their sales value, a place to record counts, and someone with 20 minutes a day. Start with <a href="/blog/abc-analysis-inventory-smarter-reorders/" className={link}>ABC analysis</a> to rank your items.</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">No count sheet yet? The free <Link to="/inventory-template/" className={link}>inventory template</Link> has one with the variance in units and dollars already worked out.</p>
                <a href={INVENTORY_TEMPLATE_XLSX} download className="mt-6 inline-flex h-11 items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-5 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.14]"><Download className="h-4 w-4" aria-hidden="true" /> Download the count sheet (.xlsx)</a>
              </ScrollReveal>
              <ScrollReveal>
                <ol className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {cycleCountingSteps.map((step, index) => (
                    <li key={step.title} className="flex gap-4 p-5">
                      <span className="font-mono text-xs text-cyan-300">{String(index + 1).padStart(2, '0')}</span>
                      <div><p className="text-sm font-semibold">{step.title}</p><p className="mt-1 text-sm leading-6 text-[#8b95a8]">{step.body}</p></div>
                    </li>
                  ))}
                </ol>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Cycle count vs full count</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Why cycle counting beats the annual count</h2>
              </ScrollReveal>
              <div className="mt-8 overflow-x-auto rounded-3xl border border-white/[0.08] bg-[#090d15]">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="border-b border-white/[0.08] text-xs uppercase tracking-[0.12em] text-white/45">
                    <tr><th scope="col" className="px-5 py-4 font-medium" /><th scope="col" className="px-5 py-4 font-medium">Cycle counting</th><th scope="col" className="px-5 py-4 font-medium">Annual physical count</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-white/75">
                    {[
                      ['How often', 'A few SKUs every day or week', 'Everything, once a year'],
                      ['Operations', 'Keep shipping while you count', 'Often closed or frozen for a day or more'],
                      ['Errors found', 'Within weeks', 'Up to a year later'],
                      ['Finding the cause', 'Recent enough to trace', 'Usually too late to tell'],
                      ['Effort', 'Small, steady, same people', 'One big push, often overtime'],
                    ].map(([label, cycle, full]) => (
                      <tr key={label}><th scope="row" className="px-5 py-3 font-semibold text-white">{label}</th><td className="px-5 py-3">{cycle}</td><td className="px-5 py-3">{full}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-xs leading-5 text-white/45">Whether cycle counts can replace a year-end count for your financial statements is your accountant’s or auditor’s call.</p>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Cycle counting in Spark</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Count, correct and reorder from the same numbers</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">Accurate stock is what every reorder decision rests on. See <Link to="/features/warehousing/" className={link}>Spark warehousing</Link> and the <Link to="/features/mobile/" className={link}>mobile app</Link>, or read <a href="/blog/what-causes-inventory-discrepancies/" className={link}>what causes inventory discrepancies</a>.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Cycle counting FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Cycle count questions</h2>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {cycleCountingFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="border-t border-white/[0.06] px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $250K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Reorder from stock you can trust</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into live reorder recommendations and draft purchase orders.</p>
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
