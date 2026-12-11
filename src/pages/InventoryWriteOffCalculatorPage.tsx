import { useId, useState } from 'react';
import { ArrowRight, BookOpenCheck, Calculator, CircleCheck, ClipboardCheck, Hourglass, Sparkles, Tags } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculateWriteOff, writeOffFaqs, writeOffReasons } from '../content/inventoryWriteOff';

type Field = 'quantity' | 'unitCost' | 'sellingPrice' | 'costToSell';
const fields: { name: Field; label: string; hint: string; prefix?: string; suffix: string }[] = [
  { name: 'quantity', label: 'Units affected', hint: 'How many units you are writing off or down.', suffix: 'units' },
  { name: 'unitCost', label: 'Cost per unit', hint: 'What each unit is on your books at.', prefix: '$', suffix: 'cost' },
  { name: 'sellingPrice', label: 'Expected selling price', hint: 'Optional. Leave blank if the stock cannot be sold at all.', prefix: '$', suffix: 'per unit' },
  { name: 'costToSell', label: 'Costs to sell', hint: 'Optional. Discounts, freight and fees per unit.', prefix: '$', suffix: 'per unit' },
];

// Every card describes behavior already shipped in the Spark monorepo
// (StockMovementMcpTools remove with a reason and the inventory-decrease
// accounting entry; AccountingEventType inventory adjustment events routed to
// QuickBooks Online, Xero and Zoho Books; cycle count adjustments; find dead
// stock); keep it that way when editing.
const sparkCards = [
  { Icon: Tags, title: 'A reason on every write-off', body: 'Remove stock as damage, shrinkage or scrap. Spark records the reason with the inventory-decrease accounting entry.' },
  { Icon: BookOpenCheck, title: 'Posted to your ledger', body: 'With QuickBooks Online, Xero or Zoho Books connected, inventory adjustments are posted to your books, so the ledger matches the shelf.' },
  { Icon: ClipboardCheck, title: 'Counts that correct the record', body: 'Record a count and Spark adjusts on-hand to what was counted, with the accounting entry for the difference.' },
  { Icon: Hourglass, title: 'Dead stock found early', body: 'Spark lists the items that have stopped selling, so you can discount them while they still have value instead of writing them off later.' },
];

const usd = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';

// Example values only. The page says so next to the inputs.
const example: Record<Field, string> = { quantity: '200', unitCost: '15', sellingPrice: '9', costToSell: '1' };

function WriteOffCalculator() {
  const id = useId();
  const [values, setValues] = useState(example);
  const toNumber = (v: string) => (v === '' ? Number.NaN : Number(v));
  const outcome = calculateWriteOff({ quantity: toNumber(values.quantity), unitCost: toNumber(values.unitCost), sellingPrice: toNumber(values.sellingPrice), costToSell: toNumber(values.costToSell) });
  const result = outcome.ok ? outcome.result : null;
  const label = result?.kind === 'write-down' ? 'Inventory write-down' : result?.kind === 'none' ? 'No write-down needed' : 'Inventory write-off';
  const account = result?.kind === 'write-down' ? 'Loss on inventory write-down' : 'Inventory write-off expense';

  return (
    <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">The stock you are writing off</p>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          {fields.map((f) => (
            <NumberField key={f.name} id={`${id}-${f.name}`} label={f.label} hint={f.hint} value={values[f.name]} onChange={(v) => setValues((current) => ({ ...current, [f.name]: v }))} prefix={f.prefix} suffix={f.suffix} />
          ))}
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The starting numbers are example values, not Spark data. Clear the selling price for a full write-off.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6 sm:p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">{result ? label : 'Inventory write-off'}</p>
          {result ? (
            <>
              <p className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">{usd(result.amount)}</p>
              <p className="mt-3 text-sm text-white/65">
                {result.kind === 'none' ? `Net realizable value of ${usd(result.nrvPerUnit)} a unit covers the cost, so the stock stays at ${usd(result.bookValue)}.` : `Book value ${usd(result.bookValue)} → ${usd(result.newValue)} after the entry.`}
              </p>
            </>
          ) : (
            <p className="mt-3 text-sm leading-6 text-white/60">Enter the units and the cost per unit to see the write-off.</p>
          )}
        </div>
        {result && result.amount > 0 && (
          <div className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-5">
            <p className="text-xs text-white/50">Journal entry</p>
            <table className="mt-3 w-full text-left text-sm">
              <thead className="text-xs text-white/40"><tr><th scope="col" className="pb-2 font-medium">Account</th><th scope="col" className="pb-2 text-right font-medium">Debit</th><th scope="col" className="pb-2 text-right font-medium">Credit</th></tr></thead>
              <tbody className="divide-y divide-white/[0.06]">
                <tr><td className="py-2">{account}</td><td className="py-2 text-right">{usd(result.amount)}</td><td /></tr>
                <tr><td className="py-2 pl-4">Inventory</td><td /><td className="py-2 text-right">{usd(result.amount)}</td></tr>
              </tbody>
            </table>
            <p className="mt-3 text-xs leading-5 text-white/40">Some businesses debit cost of goods sold instead. Agree the account with your accountant.</p>
          </div>
        )}
        <p className="text-xs leading-5 text-white/45">Write-off = units × cost. Write-down = units × (cost − net realizable value), where NRV = selling price − costs to sell.</p>
      </div>
    </div>
  );
}

export function InventoryWriteOffCalculatorPage() {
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
                Inventory write-off calculator
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">write-downs and the journal entry</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Enter the units and their cost. Add what you can still sell them for, and get a write-down to net realizable value instead of a full write-off, with the journal entry to record it.
              </p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28">
            <div className="mx-auto max-w-[1120px]"><WriteOffCalculator /></div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Write-off or write-down</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to write off inventory</h2>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Write-off = units × unit cost<br /><br />NRV = selling price − costs to sell<br />Write-down = units × (unit cost − NRV)<br /><br />Dr Inventory write-off expense<br />&nbsp;&nbsp;Cr Inventory</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Stock that went missing shows up at a count: the <Link to="/inventory-shrinkage-calculator/" className={link}>shrinkage calculator</Link> measures it. Stock that stopped selling is <Link to="/blog/what-is-dead-stock/" className={link}>dead stock</Link>, and it is cheaper to clear early than to write off late.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Worked example (illustrative numbers)</p>
                  <ol className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">1. Book value.</span> 200 units at $15 cost are on the books at $3,000.</li>
                    <li><span className="font-semibold text-white">2. Net realizable value.</span> A liquidator will pay $9 a unit and freight costs $1, so NRV is $8 a unit, or $1,600.</li>
                    <li><span className="font-semibold text-white">3. Write-down.</span> 3,000 − 1,600 = $1,400. Dr Loss on inventory write-down $1,400, Cr Inventory $1,400.</li>
                    <li><span className="font-semibold text-white">4. Full write-off.</span> If the stock is scrapped instead, the whole $3,000 is written off.</li>
                  </ol>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Why stock gets written off</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Five reasons for an inventory write-off</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Record the reason with every write-off. A year of reasons tells you whether to fix handling, buying or counting.</p>
              </ScrollReveal>
              <ScrollReveal>
                <ol className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {writeOffReasons.map((reason, index) => (
                    <li key={reason.name} className="flex gap-4 p-5">
                      <span className="font-mono text-xs text-cyan-300">{String(index + 1).padStart(2, '0')}</span>
                      <div><p className="text-sm font-semibold">{reason.name}</p><p className="mt-1 text-sm leading-6 text-[#8b95a8]">{reason.why}</p></div>
                    </li>
                  ))}
                </ol>
              </ScrollReveal>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Keep the books honest</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Write-offs recorded where they happen</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A write-off typed into a spreadsheet at year end loses the why. <Link to="/features/accounting/" className={link}>Spark Inventory accounting</Link> records it when the stock leaves.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Write-off FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Inventory write-off questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Stock that sits before it is written off also costs money to hold: see the <Link to="/inventory-carrying-cost-calculator/" className={link}>carrying cost calculator</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {writeOffFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="border-t border-white/[0.06] px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $250K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Buy what sells, write off less</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into live reorder recommendations and draft purchase orders, so less stock ends up unsold.</p>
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
