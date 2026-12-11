import { useId, useState } from 'react';
import { ArrowRight, Calculator, CircleCheck, History, Layers, PackageSearch, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculateGmroi, gmroiFaqs, gmroiFromMarginAndTurnover } from '../content/gmroi';

type Field = 'netSales' | 'cogs' | 'beginningInventory' | 'endingInventory';
const fields: { name: Field; label: string; hint: string }[] = [
  { name: 'netSales', label: 'Net sales', hint: 'Revenue for the period after returns and discounts.' },
  { name: 'cogs', label: 'Cost of goods sold', hint: 'The cost of what you sold in the same period.' },
  { name: 'beginningInventory', label: 'Beginning inventory', hint: 'Stock at cost on the first day of the period.' },
  { name: 'endingInventory', label: 'Ending inventory', hint: 'Stock at cost on the last day of the period.' },
];

// Every card describes behavior already shipped in the Spark monorepo
// (stock ledger valued from cost layers, COGS from sales, Demand ESP reorder
// recommendations, stale inventory and dead stock signals with markdown
// proposals); keep it that way when editing.
const sparkCards = [
  { Icon: Layers, title: 'Inventory at cost, by SKU', body: 'Spark keeps stock on hand for every SKU and warehouse and values it from cost layers, the denominator of GMROI.' },
  { Icon: History, title: 'Margin from real sales', body: 'Sales orders and receipts carry their costs, so gross margin comes from what actually shipped and what it cost.' },
  { Icon: Sparkles, title: 'Buy what will sell', body: 'Demand ESP forecasts each SKU, and reorder recommendations size purchases to expected demand, so average inventory stays lean.' },
  { Icon: PackageSearch, title: 'Slow stock flagged', body: 'Spark flags stock that has stopped selling and can propose a markdown, so cash is not left sitting on the shelf.' },
];

const usd = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const ratio = (value: number) => value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';

// Example values only. The page says so next to the inputs.
const exampleValues: Record<Field, string> = { netSales: '500000', cogs: '300000', beginningInventory: '90000', endingInventory: '70000' };

const gridMargins = [0.2, 0.3, 0.4, 0.5, 0.6];
const gridTurns = [2, 4, 6, 8];

function GmroiCalculator() {
  const id = useId();
  const [values, setValues] = useState(exampleValues);
  const num = (name: Field) => (values[name] === '' ? Number.NaN : Number(values[name]));

  const outcome = calculateGmroi({ netSales: num('netSales'), cogs: num('cogs'), beginningInventory: num('beginningInventory'), endingInventory: num('endingInventory') });
  const result = outcome.ok ? outcome.result : null;

  const stats = result
    ? [
        { label: 'Gross margin', value: usd(result.grossMargin) },
        { label: 'Gross margin %', value: result.grossMarginPct === null ? 'No sales' : `${result.grossMarginPct.toLocaleString('en-US', { maximumFractionDigits: 1 })}%` },
        { label: 'Average inventory at cost', value: usd(result.averageInventory) },
        { label: 'Inventory turnover', value: `${ratio(result.turnover)}×` },
      ]
    : [];

  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">One period: a year, a quarter or a season</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {fields.map((f) => (
            <NumberField key={f.name} id={`${id}-${f.name}`} label={f.label} hint={f.hint} value={values[f.name]} onChange={(v) => setValues((current) => ({ ...current, [f.name]: v }))} prefix="$" suffix={f.name === 'netSales' ? 'revenue' : 'at cost'} />
          ))}
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The starting numbers are example values, not Spark data. Replace them with your own for one SKU, one category or the whole business.</p>
      </div>

      <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6 sm:p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">GMROI</p>
          {result ? (
            <>
              <p className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">{ratio(result.gmroi)}</p>
              <p className="mt-3 text-sm leading-6 text-white/65">
                {result.gmroi >= 0
                  ? `Each $1 of inventory at cost earned $${ratio(result.gmroi)} of gross margin in the period.`
                  : 'Cost of goods sold is above sales, so this stock lost money before any operating costs.'}
              </p>
            </>
          ) : (
            <p className="mt-3 text-sm leading-6 text-white/60">
              {!outcome.ok && outcome.reason === 'no-inventory' ? 'Enter the inventory you held: GMROI is a return on it, so it needs some.' : 'Enter each figure as zero or more to see the result.'}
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
        <p className="text-xs leading-5 text-white/45">GMROI = (net sales − COGS) ÷ average inventory at cost. Average inventory = (beginning + ending) ÷ 2.</p>
      </div>
    </div>
  );
}

export function GmroiCalculatorPage() {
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
                GMROI formula and calculator
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">gross margin return on inventory</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                GMROI shows how many dollars of gross margin each dollar of inventory earns. Enter sales, cost of goods sold and inventory for a period to get GMROI, margin and turnover.
              </p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28">
            <div className="mx-auto max-w-[1120px]"><GmroiCalculator /></div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">The formula</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to calculate GMROI</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Take the gross margin a period earned and divide it by the inventory it took to earn it, at cost.</p>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">GMROI = gross margin ÷ average inventory at cost<br /><br />Gross margin = net sales − COGS<br />Average inventory = (beginning + ending) ÷ 2<br />GMROI = margin % × (net sales ÷ average inventory)<br />GMROI = margin ÷ (1 − margin) × turnover</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Need the inputs first? The <Link to="/ending-inventory-calculator/" className={link}>ending inventory calculator</Link> gives COGS and average inventory, the <Link to="/inventory-turnover-calculator/" className={link}>inventory turnover calculator</Link> gives turns, and the <Link to="/landed-cost-calculator/" className={link}>landed cost calculator</Link> gives the true cost of stock.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Worked example (illustrative numbers)</p>
                  <ol className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">1. Gross margin.</span> A year of $500,000 in net sales with $300,000 of COGS: $200,000, a 40% margin.</li>
                    <li><span className="font-semibold text-white">2. Average inventory.</span> $90,000 at cost on January 1 and $70,000 on December 31: (90,000 + 70,000) ÷ 2 = $80,000.</li>
                    <li><span className="font-semibold text-white">3. GMROI.</span> 200,000 ÷ 80,000 = 2.5. Every $1 of stock earned $2.50 of gross margin.</li>
                    <li><span className="font-semibold text-white">4. Check with turnover.</span> Turnover is 300,000 ÷ 80,000 = 3.75. Then 0.40 ÷ 0.60 × 3.75 = 2.5, the same answer.</li>
                  </ol>
                  <p className="mt-5 text-xs leading-5 text-white/45">Run it by SKU or category as well as in total. A healthy total can hide items that tie up cash and earn little.</p>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Margin and turns</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">GMROI by gross margin and inventory turnover</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">The same GMROI can come from high margin and slow turns or thin margin and fast turns. Find your row and column to see what moving either one does.</p>
              </ScrollReveal>
              <ScrollReveal className="mt-8 overflow-x-auto rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                <table className="w-full min-w-[480px] text-sm">
                  <caption className="sr-only">GMROI for each combination of gross margin and inventory turnover</caption>
                  <thead>
                    <tr className="text-xs text-white/50">
                      <th scope="col" className="pb-3 text-left font-medium">Gross margin</th>
                      {gridTurns.map((t) => <th key={t} scope="col" className="pb-3 text-right font-medium">{t} turns a year</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {gridMargins.map((m) => (
                      <tr key={m}>
                        <th scope="row" className="py-3 text-left font-medium text-white/85">{Math.round(m * 100)}%</th>
                        {gridTurns.map((t) => {
                          const g = gmroiFromMarginAndTurnover(m, t);
                          return <td key={t} className="py-3 text-right tabular-nums text-white/75">{g === null ? 'n/a' : ratio(g)}</td>;
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-4 text-xs leading-5 text-white/45">Calculated from GMROI = margin ÷ (1 − margin) × turnover, with turnover as COGS ÷ average inventory at cost.</p>
              </ScrollReveal>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Raise GMROI without guesswork</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">See which stock earns its keep</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">GMROI improves when you buy closer to demand and stop cash sitting in slow stock. <Link to="/features/inventory/" className={link}>Spark Inventory</Link> keeps both halves of the number up to date.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">GMROI FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">GMROI, margin and turnover questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Low GMROI often traces back to old stock. See <a href="/blog/what-is-dead-stock/" className={link}>what dead stock is and how to prevent it</a>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {gmroiFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="border-t border-white/[0.06] px-6 py-20 text-center md:px-8 lg:py-24">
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
