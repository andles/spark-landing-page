import { useId, useState } from 'react';
import { ArrowRight, Calculator, CircleCheck, Coins, PackageSearch, Receipt, Sparkles, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculateMarkup, markupFaqs, markupTable, type MarkupMode } from '../content/markup';

const modes: { mode: MarkupMode; label: string; field: string; hint: string; prefix?: string; suffix: string; example: string }[] = [
  { mode: 'markup', label: 'Markup %', field: 'Markup', hint: 'How much you add on top of cost, as a percent of cost.', suffix: '%', example: '50' },
  { mode: 'price', label: 'Selling price', field: 'Selling price per unit', hint: 'What a customer pays for one unit.', prefix: '$', suffix: 'USD', example: '30' },
  { mode: 'margin', label: 'Target margin', field: 'Target gross margin', hint: 'Profit as a percent of the selling price. Must be under 100%.', suffix: '%', example: '40' },
];

// Every card describes behavior already shipped in the Spark monorepo (item
// costs from purchase orders and supplier price books, DemandAnalysis pricing
// scenarios, reorder recommendations); keep it that way when editing.
const sparkCards = [
  { Icon: Receipt, title: 'Costs from what you paid', body: 'Spark keeps each item’s cost from your purchase orders and supplier price books, including quantity breaks, so margin is worked out on real costs instead of a number typed in once.' },
  { Icon: Coins, title: 'Landed cost on the PO', body: 'Allocate freight, duties and other charges across the lines of a purchase order, so the cost you mark up includes getting the stock to your shelf.' },
  { Icon: Tag, title: 'Hold, mark down or bundle', body: 'Ask Claude or ChatGPT through the Spark connector how long an item’s stock takes to clear at the current price, with a markdown, or in a bundle, and what margin each keeps.' },
  { Icon: PackageSearch, title: 'Buy what sells', body: 'Demand ESP forecasts every SKU and turns it into reorder recommendations, so you hold less of the items that only sell at a discount.' },
];

const fmtMoney = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtPct = (value: number) => `${value.toLocaleString('en-US', { maximumFractionDigits: 1 })}%`;

function MarkupCalculator() {
  const idPrefix = useId();
  const [mode, setMode] = useState<MarkupMode>('markup');
  const [cost, setCost] = useState('20');
  const [values, setValues] = useState<Record<MarkupMode, string>>({ markup: '50', price: '30', margin: '40' });
  const active = modes.find((m) => m.mode === mode) ?? modes[0];

  const result = calculateMarkup({
    cost: cost === '' ? Number.NaN : Number(cost),
    mode,
    value: values[mode] === '' ? Number.NaN : Number(values[mode]),
  });

  const stats = result
    ? [
        { label: 'Selling price', value: fmtMoney(result.price) },
        { label: 'Profit per unit', value: fmtMoney(result.profit) },
        { label: 'Markup', value: fmtPct(result.markupPct) },
        { label: 'Gross margin', value: fmtPct(result.marginPct) },
      ]
    : [];

  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <fieldset>
          <legend className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">I know the cost and the</legend>
          <div className="mt-4 grid grid-cols-3 gap-2" role="radiogroup">
            {modes.map((m) => (
              <button
                key={m.mode}
                type="button"
                role="radio"
                aria-checked={mode === m.mode}
                onClick={() => setMode(m.mode)}
                className={`rounded-xl border px-2 py-3 text-sm font-semibold transition-colors ${mode === m.mode ? 'border-cyan-300/60 bg-cyan-300/[0.1] text-white' : 'border-white/[0.1] bg-white/[0.02] text-white/60 hover:text-white'}`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <NumberField id={`${idPrefix}-cost`} label="Cost per unit" hint="Supplier price plus freight and duties for one unit." value={cost} onChange={setCost} prefix="$" suffix="USD" />
          <NumberField
            id={`${idPrefix}-${mode}`}
            label={active.field}
            hint={active.hint}
            value={values[mode]}
            onChange={(value) => setValues((current) => ({ ...current, [mode]: value }))}
            prefix={active.prefix}
            suffix={active.suffix}
          />
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The starting numbers are example values, not Spark data. Replace them with your own.</p>
      </div>

      <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6 sm:p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">{mode === 'markup' || mode === 'margin' ? 'Selling price' : 'Markup'}</p>
          {result ? (
            <>
              <p className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">{mode === 'price' ? fmtPct(result.markupPct) : fmtMoney(result.price)}</p>
              <p className="mt-4 text-sm text-white/60">
                {result.profit >= 0 ? 'You keep' : 'You lose'} <span className="font-semibold text-white">{fmtMoney(Math.abs(result.profit))}</span> per unit: a {fmtPct(result.markupPct)} markup on cost and a {fmtPct(result.marginPct)} gross margin on the price.
              </p>
            </>
          ) : (
            <p className="mt-3 text-sm leading-6 text-white/60">Enter a cost above zero{mode === 'margin' ? ' and a margin under 100%' : mode === 'price' ? ' and a selling price above zero' : ' and a markup of 0% or more'} to see the result.</p>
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
        <p className="text-xs leading-5 text-white/45">Markup = (price − cost) ÷ cost × 100. Margin = (price − cost) ÷ price × 100.</p>
      </div>
    </div>
  );
}

export function MarkupCalculatorPage() {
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
                <Calculator className="h-4 w-4" aria-hidden="true" /> Free pricing tool
              </div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Markup calculator
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">with margin, profit and the formula</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Enter your cost and a markup to get the selling price, or enter a price to see the markup and margin you are really making. You can also price to a target margin.
              </p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28">
            <div className="mx-auto max-w-[1120px]">
              <MarkupCalculator />
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">The markup formula</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to calculate markup</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Subtract the cost from the selling price to get the profit per unit, then divide that profit by the cost. Multiply by 100 for a percent.</p>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Markup % = (selling price − cost) ÷ cost × 100<br />Selling price = cost × (1 + markup ÷ 100)</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Margin uses the same profit but divides by the price, so it is always the smaller number. For when to use each, read <a href="/blog/margin-vs-markup/" className="font-semibold text-cyan-300 underline underline-offset-4 hover:text-white">margin vs markup</a>. For the other things that go into a price, see <a href="/blog/how-to-calculate-selling-price/" className="font-semibold text-cyan-300 underline underline-offset-4 hover:text-white">how to calculate selling price</a>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Worked example (illustrative numbers)</p>
                  <ol className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">1. Landed cost.</span> A mug costs $17.50 from the supplier plus $2.50 of freight and duty: $20 per unit.</li>
                    <li><span className="font-semibold text-white">2. Price from markup.</span> A 50% markup: $20 × 1.5 = $30. The profit is $10 per unit.</li>
                    <li><span className="font-semibold text-white">3. The margin it gives.</span> $10 ÷ $30 × 100 = 33.3%. A 50% markup is a 33.3% margin, not 50%.</li>
                    <li><span className="font-semibold text-white">4. Pricing to a margin.</span> To make a 40% margin, divide the cost by 0.6: $20 ÷ 0.6 = $33.33, a 66.7% markup.</li>
                  </ol>
                  <p className="mt-5 text-xs leading-5 text-white/45">Leave the freight out of step 1 and the same $30 price looks like a 71% markup. Always mark up the landed cost.</p>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Markup to margin chart</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Common markups and the margin each gives</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">Multiply your cost by the multiplier to get the price. Margin = markup ÷ (100 + markup) × 100.</p>
              </ScrollReveal>
              <div className="mt-8 overflow-x-auto rounded-3xl border border-white/[0.08] bg-[#090d15]">
                <table className="w-full min-w-[420px] text-left text-sm">
                  <thead className="border-b border-white/[0.08] text-xs uppercase tracking-[0.12em] text-white/45">
                    <tr><th scope="col" className="px-5 py-4 font-medium">Markup</th><th scope="col" className="px-5 py-4 font-medium">Gross margin</th><th scope="col" className="px-5 py-4 font-medium">Price multiplier</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-white/80">
                    {markupTable.map((row) => (
                      <tr key={row.markupPct}>
                        <td className="px-5 py-3 font-semibold text-white">{fmtPct(row.markupPct)}</td>
                        <td className="px-5 py-3">{fmtPct(row.marginPct)}</td>
                        <td className="px-5 py-3 font-mono">× {row.multiplier.toLocaleString('en-US', { maximumFractionDigits: 3 })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Beyond one price</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Keep your margin right across every SKU</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A markup is only as good as the cost under it, and costs move with every order. Spark Inventory keeps item costs current from your <Link to="/features/purchasing/" className="font-semibold text-cyan-300 underline underline-offset-4 hover:text-white">purchasing</Link> and shows what is worth reordering.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Markup FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Markup and margin questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Checking how fast stock sells at that price? Try the <Link to="/sell-through-rate-calculator/" className="font-semibold text-cyan-300 underline underline-offset-4 hover:text-white">sell-through rate calculator</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {markupFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="border-t border-white/[0.06] px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $250K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Price on real costs, reorder on real demand</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into live reorder recommendations and draft purchase orders, with each item’s cost kept from your purchase orders.</p>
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
