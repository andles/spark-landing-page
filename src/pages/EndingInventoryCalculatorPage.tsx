import { useId, useState } from 'react';
import { ArrowRight, Calculator, CircleCheck, ClipboardCheck, History, Layers, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculateEndingInventory, endingInventoryFaqs, type SolveFor } from '../content/endingInventory';

const modes: { solveFor: SolveFor; label: string; answer: string; formula: string }[] = [
  { solveFor: 'ending', label: 'Ending inventory', answer: 'Ending inventory', formula: 'Ending inventory = beginning inventory + purchases − COGS' },
  { solveFor: 'beginning', label: 'Beginning inventory', answer: 'Beginning inventory', formula: 'Beginning inventory = ending inventory + COGS − purchases' },
  { solveFor: 'cogs', label: 'COGS', answer: 'Cost of goods sold', formula: 'COGS = beginning inventory + purchases − ending inventory' },
];

type Field = 'beginning' | 'purchases' | 'cogs' | 'ending';
const fields: { name: Field; label: string; hint: string }[] = [
  { name: 'beginning', label: 'Beginning inventory', hint: 'Stock at cost on the first day. Last period’s ending inventory.' },
  { name: 'purchases', label: 'Purchases', hint: 'Stock bought during the period at cost, freight in included.' },
  { name: 'cogs', label: 'Cost of goods sold', hint: 'The cost of what you sold in the period.' },
  { name: 'ending', label: 'Ending inventory', hint: 'Stock at cost on the last day, from a count.' },
];

// Every card describes behavior already shipped in the Spark monorepo
// (stock ledger by SKU and warehouse, cost-layer valuation, counts and audit
// log, Demand ESP); keep it that way when editing.
const sparkCards = [
  { Icon: Layers, title: 'Stock valued at cost', body: 'Spark keeps stock on hand for every SKU and warehouse as orders, receipts, transfers and adjustments happen, and values it from cost layers.' },
  { Icon: ClipboardCheck, title: 'Counts that explain the gap', body: 'Count on the web or by scanning on the mobile app. Each adjustment is recorded with who made it and why, so shrinkage can be traced.' },
  { Icon: History, title: 'COGS from real sales', body: 'Sales orders and receipts carry their costs, so cost of goods sold comes from what actually shipped instead of a year-end plug.' },
  { Icon: Sparkles, title: 'Plan the next period', body: 'Demand ESP forecasts each SKU, so you can see what ending inventory will look like before you place the next order.' },
];

const usd = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';

// Example values only. The page says so next to the inputs.
const exampleValues: Record<Field, string> = { beginning: '40000', purchases: '25000', cogs: '30000', ending: '35000' };

function EndingInventoryCalculator() {
  const id = useId();
  const [solveFor, setSolveFor] = useState<SolveFor>('ending');
  const [values, setValues] = useState(exampleValues);
  const mode = modes.find((m) => m.solveFor === solveFor) ?? modes[0];
  const num = (name: Field) => (values[name] === '' ? Number.NaN : Number(values[name]));

  const outcome = calculateEndingInventory({ solveFor, beginning: num('beginning'), purchases: num('purchases'), cogs: num('cogs'), ending: num('ending') });
  const result = outcome.ok ? outcome.result : null;
  const answer = result ? result[solveFor] : null;

  const stats = result
    ? [
        { label: 'Goods available for sale', value: usd(result.available) },
        { label: 'Average inventory', value: usd(result.averageInventory) },
        { label: 'Inventory turnover', value: result.turnover === null ? 'No stock held' : `${result.turnover.toLocaleString('en-US', { maximumFractionDigits: 2 })}×` },
        { label: solveFor === 'cogs' ? 'Ending inventory' : 'Cost of goods sold', value: usd(solveFor === 'cogs' ? result.ending : result.cogs) },
      ]
    : [];

  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <fieldset>
          <legend className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Calculate</legend>
          <div className="mt-4 grid grid-cols-3 gap-2" role="radiogroup">
            {modes.map((m) => (
              <button key={m.solveFor} type="button" role="radio" aria-checked={solveFor === m.solveFor} onClick={() => setSolveFor(m.solveFor)} className={`rounded-xl border px-2 py-3 text-sm font-semibold transition-colors ${solveFor === m.solveFor ? 'border-cyan-300/60 bg-cyan-300/[0.1] text-white' : 'border-white/[0.1] bg-white/[0.02] text-white/60 hover:text-white'}`}>
                {m.label}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          {fields.filter((f) => f.name !== solveFor).map((f) => (
            <NumberField key={f.name} id={`${id}-${f.name}`} label={f.label} hint={f.hint} value={values[f.name]} onChange={(v) => setValues((current) => ({ ...current, [f.name]: v }))} prefix="$" suffix="at cost" />
          ))}
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The starting numbers are example values, not Spark data. Replace them with your own, all at cost for the same period.</p>
      </div>

      <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6 sm:p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">{mode.answer}</p>
          {answer !== null ? (
            <p className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">{usd(answer)}</p>
          ) : (
            <p className="mt-3 text-sm leading-6 text-white/60">
              {!outcome.ok && outcome.reason === 'negative'
                ? 'These numbers cannot all be true: the answer would be below zero. Check that every figure is at cost and covers the same period.'
                : 'Enter each figure as zero or more to see the result.'}
            </p>
          )}
        </div>
        {result && (
          <div className="grid grid-cols-2 gap-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-5">
                <p className="text-xs text-white/50">{stat.label}</p>
                <p className="mt-2 text-2xl font-semibold">{stat.value}</p>
              </div>
            ))}
          </div>
        )}
        <p className="text-xs leading-5 text-white/45">{mode.formula}. Average inventory = (beginning + ending) ÷ 2.</p>
      </div>
    </div>
  );
}

export function EndingInventoryCalculatorPage() {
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
                Ending inventory formula
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">and calculator, with COGS and average inventory</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Ending inventory, beginning inventory and cost of goods sold all come from one equation. Enter any three figures to get the fourth, plus average inventory and turnover.
              </p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28">
            <div className="mx-auto max-w-[1120px]"><EndingInventoryCalculator /></div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">The formulas</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to calculate ending inventory</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Everything you had to sell in a period either sold or is still on the shelf. Write that down and each formula falls out of it.</p>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Beginning inventory + purchases = COGS + ending inventory<br /><br />Ending inventory = beginning + purchases − COGS<br />Beginning inventory = ending + COGS − purchases<br />COGS = beginning + purchases − ending<br />Average inventory = (beginning + ending) ÷ 2</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Use cost, not selling price, for every figure, and the same costing method throughout. See <a href="/blog/fifo-vs-lifo/" className={link}>FIFO vs LIFO</a> for how the method changes the numbers, and the <Link to="/inventory-turnover-calculator/" className={link}>inventory turnover calculator</Link> for days in inventory.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Worked example (illustrative numbers)</p>
                  <ol className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">1. Goods available.</span> The quarter starts with $40,000 of stock at cost and $25,000 is bought: $65,000 available to sell.</li>
                    <li><span className="font-semibold text-white">2. Ending inventory.</span> Goods costing $30,000 sell: 40,000 + 25,000 − 30,000 = $35,000 should be left.</li>
                    <li><span className="font-semibold text-white">3. Check it with a count.</span> The count finds $33,800. The $1,200 gap is shrinkage, and COGS for the books becomes $31,200.</li>
                    <li><span className="font-semibold text-white">4. Average inventory.</span> (40,000 + 33,800) ÷ 2 = $36,900, which turnover is measured against.</li>
                  </ol>
                  <p className="mt-5 text-xs leading-5 text-white/45">The formula says what should be there; only a count says what is. Run both, and track the gap.</p>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Skip the period-end math</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Know your inventory value every day, not once a quarter</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">The formula is only needed when stock is not tracked as it moves. <Link to="/features/inventory/" className={link}>Spark Inventory</Link> keeps the running numbers for you.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Ending inventory FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Ending inventory, COGS and average inventory questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Tracking stock in a spreadsheet? Start from the free <Link to="/inventory-template/" className={link}>inventory template</Link>, which includes a count sheet.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {endingInventoryFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $250K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">See your stock and what to reorder, every day</h2>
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
