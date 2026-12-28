import { useId, useState } from 'react';
import { ArrowRight, Calculator, CircleCheck, PackageSearch, Scale, Settings2, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import ToolNextStep from '../agency/ToolNextStep';
import { calculateCarryingCost, carryingCostFaqs } from '../content/carryingCost';

type Field = 'averageInventoryValue' | 'costOfCapitalPct' | 'storage' | 'service' | 'risk' | 'unitCost' | 'daysHeld';
const costFields: { name: Field; label: string; hint: string; prefix?: string; suffix: string }[] = [
  { name: 'averageInventoryValue', label: 'Average inventory value', hint: 'Stock on hand at cost, averaged over the year.', prefix: '$', suffix: 'at cost' },
  { name: 'costOfCapitalPct', label: 'Cost of capital', hint: 'Your borrowing rate, or the return the cash could earn elsewhere.', suffix: '% a year' },
  { name: 'storage', label: 'Storage', hint: 'Warehouse rent, utilities, racking and handling labor.', prefix: '$', suffix: 'a year' },
  { name: 'service', label: 'Insurance, taxes and systems', hint: 'Inventory insurance, inventory or property taxes, and tracking software.', prefix: '$', suffix: 'a year' },
  { name: 'risk', label: 'Shrink, damage and obsolescence', hint: 'Stock lost, spoiled, damaged or written down as out of date.', prefix: '$', suffix: 'a year' },
];
const unitFields: { name: Field; label: string; hint: string; prefix?: string; suffix: string }[] = [
  { name: 'unitCost', label: 'Unit cost of one item', hint: 'Optional. Gives the holding cost per unit.', prefix: '$', suffix: 'per unit' },
  { name: 'daysHeld', label: 'Days it sits in stock', hint: 'Optional. For example, weeks of supply × 7.', suffix: 'days' },
];

// Every card describes behavior already shipped in the Spark monorepo
// (order cost settings: percent_of_cost / per_unit / per_volume carrying
// cost and cost of capital pricing order plans, 3PL client carrying rates,
// Demand ESP forecasts, dead stock reports); keep it that way when editing.
const sparkCards = [
  { Icon: Settings2, title: 'Your carrying cost, set once', body: 'Enter it as a yearly percent of item cost, or as a flat monthly storage charge per unit or by volume, with your cost of capital alongside.' },
  { Icon: Scale, title: 'Order plans priced on it', body: 'Spark prices the order plans it recommends with your carrying cost and order priority, so suggested order sizes weigh what the stock costs to hold.' },
  { Icon: Sparkles, title: 'Orders sized to the forecast', body: 'Demand ESP forecasts every SKU, so reorder recommendations follow expected demand instead of filling the shelf by habit.' },
  { Icon: PackageSearch, title: 'Dead stock found early', body: 'Ask Spark which items are not selling, so the stock that costs you most to carry is cleared before it ages further.' },
];

const usd = (value: number, digits = 2) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: digits, maximumFractionDigits: digits });
const pct = (value: number) => `${value.toLocaleString('en-US', { maximumFractionDigits: 1 })}%`;
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const barColors: Record<string, string> = { capital: 'bg-cyan-400', storage: 'bg-violet-400', service: 'bg-fuchsia-400', risk: 'bg-amber-300' };

// Example values only. The page says so next to the inputs.
const example: Record<Field, string> = { averageInventoryValue: '250000', costOfCapitalPct: '10', storage: '18000', service: '5000', risk: '12000', unitCost: '12', daysHeld: '90' };

function CarryingCostCalculator() {
  const id = useId();
  const [values, setValues] = useState(example);
  const toNumber = (v: string) => (v === '' ? Number.NaN : Number(v));
  const outcome = calculateCarryingCost({
    averageInventoryValue: toNumber(values.averageInventoryValue),
    costOfCapitalPct: toNumber(values.costOfCapitalPct),
    storage: toNumber(values.storage),
    service: toNumber(values.service),
    risk: toNumber(values.risk),
    unitCost: toNumber(values.unitCost),
    daysHeld: toNumber(values.daysHeld),
  });
  const result = outcome.ok ? outcome.result : null;
  const field = (f: (typeof costFields)[number]) => (
    <NumberField key={f.name} id={`${id}-${f.name}`} label={f.label} hint={f.hint} value={values[f.name]} onChange={(v) => setValues((current) => ({ ...current, [f.name]: v }))} prefix={f.prefix} suffix={f.suffix} />
  );

  return (
    <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Your yearly costs of holding stock</p>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">{costFields.map(field)}</div>
        <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Holding cost of one item</p>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">{unitFields.map(field)}</div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The starting numbers are example values, not Spark data. Replace them with a year of your own costs.</p>
      </div>

      <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6 sm:p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Inventory carrying cost rate</p>
          {result ? (
            <>
              <p className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">{pct(result.ratePct)}</p>
              <p className="mt-3 text-sm text-white/65">of inventory value a year: {usd(result.annualCost, 0)}, or {usd(result.monthlyCost, 0)} a month</p>
            </>
          ) : (
            <p className="mt-3 text-sm leading-6 text-white/60">
              {!outcome.ok && outcome.reason === 'no-inventory' ? 'Enter an average inventory value above zero to see the rate.' : 'Enter every yearly cost as zero or more to see the result.'}
            </p>
          )}
        </div>
        {result && (
          <>
            <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6">
              <p className="text-xs text-white/50">Where the carrying cost goes</p>
              <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-white/[0.06]" aria-hidden="true">
                {result.components.map((c) => <div key={c.key} className={barColors[c.key]} style={{ width: `${c.sharePct}%` }} />)}
              </div>
              <ul className="mt-4 space-y-2 text-sm">
                {result.components.map((c) => (
                  <li key={c.key} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-white/75"><span className={`h-2.5 w-2.5 rounded-full ${barColors[c.key]}`} aria-hidden="true" />{c.label}</span>
                    <span className="tabular-nums text-white/85">{usd(c.amount, 0)} <span className="text-white/45">({pct(c.ratePct)})</span></span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Holding cost per unit, per year', value: result.holdingCostPerUnitYear === null ? 'n/a' : usd(result.holdingCostPerUnitYear) },
                { label: 'Per unit, per month', value: result.holdingCostPerUnitMonth === null ? 'n/a' : usd(result.holdingCostPerUnitMonth) },
                { label: `Per unit for ${values.daysHeld || '?'} days`, value: result.holdingCostForDays === null ? 'n/a' : usd(result.holdingCostForDays) },
                { label: 'Per $1 of stock, per year', value: usd(result.ratePct / 100) },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-5">
                  <p className="text-xs text-white/50">{stat.label}</p>
                  <p className="mt-2 text-2xl font-semibold">{stat.value}</p>
                </div>
              ))}
            </div>
          </>
        )}
        <p className="text-xs leading-5 text-white/45">Carrying cost % = (capital + storage + service + risk costs) ÷ average inventory value × 100. Capital cost = inventory value × cost of capital.</p>
      </div>
    </div>
  );
}

export function InventoryCarryingCostCalculatorPage() {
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
                Inventory carrying cost calculator
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">with the formula and holding cost per unit</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Enter a year of capital, storage, insurance and shrink costs. Get your carrying cost rate, what each part adds, and what one unit costs to hold for as long as it sits on the shelf.
              </p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28">
            <div className="mx-auto max-w-[1120px]"><CarryingCostCalculator /></div>
          </section>

          <ToolNextStep text="Carrying too much stock? Spark Inventory forecasts every SKU and recommends order sizes that keep carrying cost down without stockouts." />

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">The formula</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to calculate inventory carrying cost</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Add up a year of every cost of holding stock, then divide by the average value of the stock you held.</p>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Carrying cost % = (capital + storage + service + risk) ÷ average inventory value × 100<br /><br />Capital cost = average inventory value × cost of capital<br />Holding cost per unit per year = unit cost × carrying cost %<br />Holding cost for a stay = per unit per year × days held ÷ 365</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Need average inventory first? The <Link to="/ending-inventory-calculator/" className={link}>ending inventory calculator</Link> works it out. Then put the holding cost per unit into the <Link to="/eoq-calculator/" className={link}>EOQ calculator</Link> to size your orders, and check how long stock sits with the <Link to="/weeks-of-supply-calculator/" className={link}>weeks of supply calculator</Link>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Worked example (illustrative numbers)</p>
                  <ol className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">1. Capital.</span> $80,000 of average inventory at an 8% cost of capital: $6,400.</li>
                    <li><span className="font-semibold text-white">2. Storage.</span> The share of rent, utilities and handling for the stock: $7,200.</li>
                    <li><span className="font-semibold text-white">3. Service and risk.</span> $1,600 of insurance and taxes, and $2,400 of shrink and write-offs.</li>
                    <li><span className="font-semibold text-white">4. Carrying cost.</span> 6,400 + 7,200 + 1,600 + 2,400 = $17,600 a year, or 22% of the $80,000 held.</li>
                  </ol>
                  <p className="mt-5 text-xs leading-5 text-white/45">At 22%, a $10 item costs $2.20 a year to hold. If it sits for 90 days before it sells, holding it costs about 54 cents, which comes straight out of its margin.</p>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Put the number to work</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Order with your carrying cost built in</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">Knowing your rate helps only if it shapes how much you buy. <Link to="/features/purchasing/" className={link}>Spark Inventory purchasing</Link> uses it when it sizes the orders it recommends.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Carrying cost FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Carrying cost and holding cost questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Bringing stock in from overseas? Freight and duty belong in its cost too: see the <Link to="/landed-cost-calculator/" className={link}>landed cost calculator</Link>. To see what that stock earns back, use the <Link to="/gmroi-calculator/" className={link}>GMROI calculator</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {carryingCostFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $150K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Carry the stock that sells, not the stock that sits</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into live reorder recommendations and draft purchase orders.</p>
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
