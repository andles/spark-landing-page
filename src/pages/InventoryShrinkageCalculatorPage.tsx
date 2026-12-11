import { useId, useState } from 'react';
import { ArrowRight, Calculator, CircleCheck, ClipboardCheck, History, PackageCheck, Sparkles, Tags } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculateShrinkage, shrinkageCauses, shrinkageFaqs } from '../content/shrinkage';

type Field = 'bookValue' | 'countedValue' | 'netSales' | 'grossMarginPct';
const fields: { name: Field; label: string; hint: string; prefix?: string; suffix: string }[] = [
  { name: 'bookValue', label: 'Book inventory', hint: 'What your records say you hold, at cost.', prefix: '$', suffix: 'at cost' },
  { name: 'countedValue', label: 'Physical count', hint: 'What the count found, valued at the same cost.', prefix: '$', suffix: 'at cost' },
  { name: 'netSales', label: 'Net sales for the period', hint: 'Optional. Sales since the last count, after returns and discounts.', prefix: '$', suffix: 'sales' },
  { name: 'grossMarginPct', label: 'Gross margin', hint: 'Optional. Shows the sales it takes to earn the loss back.', suffix: '%' },
];

// Every card describes behavior already shipped in the Spark monorepo
// (StockMovementMcpTools: count / add / remove with a reason and the
// inventory-decrease accounting entry, per-item movement log; receiving
// against the PO with short and over lines flagged); keep it that way when
// editing.
const sparkCards = [
  { Icon: ClipboardCheck, title: 'Counts that correct the record', body: 'Record a count and Spark sets that location’s on-hand to what was counted, so the gap shows up on the day you find it.' },
  { Icon: Tags, title: 'A reason on every write-off', body: 'Remove stock as damage, shrinkage or samples. Spark records the reason along with the inventory-decrease accounting entry.' },
  { Icon: History, title: 'A movement log per item', body: 'Every receipt, sale, adjustment, move and transfer is listed for each item, so you can see when a shortfall appeared.' },
  { Icon: PackageCheck, title: 'Short deliveries flagged', body: 'Receive against the purchase order on the web or by scanning on the mobile app. Short and over deliveries are flagged on the line.' },
];

const usd = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const pct = (value: number) => `${value.toLocaleString('en-US', { maximumFractionDigits: 2 })}%`;
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';

// Example values only. The page says so next to the inputs.
const example: Record<Field, string> = { bookValue: '120000', countedValue: '116400', netSales: '240000', grossMarginPct: '40' };

function ShrinkageCalculator() {
  const id = useId();
  const [values, setValues] = useState(example);
  const toNumber = (v: string) => (v === '' ? Number.NaN : Number(v));
  const outcome = calculateShrinkage({
    bookValue: toNumber(values.bookValue),
    countedValue: toNumber(values.countedValue),
    netSales: toNumber(values.netSales),
    grossMarginPct: toNumber(values.grossMarginPct),
  });
  const result = outcome.ok ? outcome.result : null;
  const overage = result !== null && result.shrinkage < 0;

  let headline = '';
  if (result) {
    if (overage) headline = 'The count found more than your records. Check for unrecorded receipts, returns or a miscount.';
    else if (result.pctOfSales === null) headline = `${pct(result.pctOfInventory)} of the stock on your books. Add net sales for the shrinkage rate.`;
    else headline = `A ${pct(result.pctOfSales)} shrinkage rate on net sales`;
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Your records against the count</p>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          {fields.map((f) => (
            <NumberField key={f.name} id={`${id}-${f.name}`} label={f.label} hint={f.hint} value={values[f.name]} onChange={(v) => setValues((current) => ({ ...current, [f.name]: v }))} prefix={f.prefix} suffix={f.suffix} />
          ))}
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The starting numbers are example values, not Spark data. Replace them with your last count.</p>
      </div>

      <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6 sm:p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">{overage ? 'Count overage' : 'Inventory shrinkage'}</p>
          {result ? (
            <>
              <p className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">{usd(Math.abs(result.shrinkage))}</p>
              <p className="mt-3 text-sm text-white/65">{headline}</p>
            </>
          ) : (
            <p className="mt-3 text-sm leading-6 text-white/60">
              {!outcome.ok && outcome.reason === 'no-inventory' ? 'Enter a book inventory value above zero to see the result.' : 'Enter the book and counted values as zero or more to see the result.'}
            </p>
          )}
        </div>
        {result && !overage && (
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Share of stock lost', value: pct(result.pctOfInventory) },
              { label: 'Shrinkage rate (of sales)', value: result.pctOfSales === null ? 'n/a' : pct(result.pctOfSales) },
              { label: 'Sales to earn it back', value: result.salesToRecover === null ? 'n/a' : usd(result.salesToRecover) },
              { label: 'Stock found by the count', value: usd(toNumber(values.countedValue)) },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-5">
                <p className="text-xs text-white/50">{stat.label}</p>
                <p className="mt-2 text-2xl font-semibold">{stat.value}</p>
              </div>
            ))}
          </div>
        )}
        <p className="text-xs leading-5 text-white/45">Shrinkage = book inventory − physical inventory. Shrinkage rate = shrinkage ÷ net sales × 100.</p>
      </div>
    </div>
  );
}

export function InventoryShrinkageCalculatorPage() {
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
                Inventory shrinkage calculator
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">with the shrinkage formula and rate</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Enter what your records say you hold and what the count found. Get your shrinkage in dollars, as a percent of sales and of inventory, and the sales it takes to earn the loss back.
              </p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28">
            <div className="mx-auto max-w-[1120px]"><ShrinkageCalculator /></div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">The formula</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to calculate inventory shrinkage</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Count the stock, value it at cost, and compare it with what your records say you should have.</p>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Shrinkage = book inventory − physical inventory<br /><br />Shrinkage rate = shrinkage ÷ net sales × 100<br />Share of stock lost = shrinkage ÷ book inventory × 100<br />Sales to earn it back = shrinkage ÷ gross margin %</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Shrinkage is only as good as the count behind it. <Link to="/cycle-counting/" className={link}>Cycle counting</Link> catches it sooner than one count a year, the <Link to="/ending-inventory-calculator/" className={link}>ending inventory calculator</Link> gives the book figure, and the free <Link to="/inventory-template/" className={link}>inventory template</Link> includes a count sheet.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Worked example (illustrative numbers)</p>
                  <ol className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">1. Book inventory.</span> Your records show $120,000 of stock at cost.</li>
                    <li><span className="font-semibold text-white">2. Physical count.</span> The count, valued at cost, finds $116,400.</li>
                    <li><span className="font-semibold text-white">3. Shrinkage.</span> 120,000 − 116,400 = $3,600, or 3% of the stock on the books.</li>
                    <li><span className="font-semibold text-white">4. Shrinkage rate.</span> On $240,000 of net sales for the period: 3,600 ÷ 240,000 = 1.5%.</li>
                  </ol>
                  <p className="mt-5 text-xs leading-5 text-white/45">At a 40% gross margin, earning back that $3,600 takes $9,000 of extra sales.</p>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Where it goes</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">The five causes of inventory shrinkage</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Not all shrinkage is theft. Much of it is stock that left or arrived without paperwork to match, and better records fix that.</p>
              </ScrollReveal>
              <ScrollReveal>
                <ol className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {shrinkageCauses.map((cause, index) => (
                    <li key={cause.name} className="flex gap-4 p-5">
                      <span className="font-mono text-xs text-cyan-300">{String(index + 1).padStart(2, '0')}</span>
                      <div><p className="text-sm font-semibold">{cause.name}</p><p className="mt-1 text-sm leading-6 text-[#8b95a8]">{cause.why}</p></div>
                    </li>
                  ))}
                </ol>
              </ScrollReveal>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Stop the next loss</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Catch shrinkage where it starts</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A shrinkage number tells you how much went missing, not where. <Link to="/features/inventory/" className={link}>Spark Inventory</Link> keeps the record that shows where.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Shrinkage FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Inventory shrinkage questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Missing stock cost money to hold while it sat on the books: see the <Link to="/inventory-carrying-cost-calculator/" className={link}>carrying cost calculator</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {shrinkageFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="border-t border-white/[0.06] px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $250K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Know what you have, and what went missing</h2>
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
