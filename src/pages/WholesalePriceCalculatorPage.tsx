import { useId, useState } from 'react';
import { ArrowRight, Calculator, CircleCheck, ListOrdered, Sparkles, Store, Tags } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculateWholesale, wholesalePriceFaqs, type WholesaleMode } from '../content/wholesalePrice';

// Every card describes behavior already shipped in the Spark monorepo
// (Areas/PriceLists: customer price lists and assignments resolved by
// CustomerPriceResolver; item volume pricing; Areas/B2BStore prices each
// signed-in customer's catalog through their price list).
const sparkCards = [
  { Icon: ListOrdered, title: 'Price lists per customer', body: 'Build wholesale price lists and assign them to customers, so each account is charged its own agreed price.' },
  { Icon: Tags, title: 'Volume pricing', body: 'Set lower prices for larger quantities on an item, and check each tier still clears your margin.' },
  { Icon: Store, title: 'A B2B store that knows the price', body: 'Wholesale customers order from your Spark B2B store and see the prices on their own list.' },
];

const usd = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const pct = (value: number) => `${value.toLocaleString('en-US', { maximumFractionDigits: 1 })}%`;
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const num = (value: string) => (value === '' ? Number.NaN : Number(value));

function WholesaleCalculator() {
  const id = useId();
  const [mode, setMode] = useState<WholesaleMode>('cost');
  // Example values only. The page says so next to the inputs.
  const [unitCost, setUnitCost] = useState('12');
  const [yourMargin, setYourMargin] = useState('45');
  const [retailPrice, setRetailPrice] = useState('49.99');
  const [retailerMargin, setRetailerMargin] = useState('50');
  const result = calculateWholesale({ mode, unitCost: num(unitCost), yourMarginPct: num(yourMargin), retailPrice: num(retailPrice), retailerMarginPct: num(retailerMargin) });

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <div role="radiogroup" aria-label="Start from" className="grid grid-cols-2 gap-2 rounded-full border border-white/[0.08] p-1">
          {([['cost', 'Start from my cost'], ['retail', 'Start from retail price']] as const).map(([value, label]) => (
            <button key={value} type="button" role="radio" aria-checked={mode === value} onClick={() => setMode(value)} className={`rounded-full px-3 py-2 text-sm font-semibold transition-colors ${mode === value ? 'bg-cyan-400 text-[#06080d]' : 'text-white/60 hover:text-white'}`}>{label}</button>
          ))}
        </div>
        <div className="mt-6 space-y-5">
          <NumberField id={`${id}-cost`} label="Your unit cost" hint="Use landed cost: product, freight and duty" value={unitCost} onChange={setUnitCost} prefix="$" suffix="per unit" />
          {mode === 'cost'
            ? <NumberField id={`${id}-margin`} label="Your target margin" hint="Gross margin on the wholesale price" value={yourMargin} onChange={setYourMargin} suffix="%" />
            : <NumberField id={`${id}-retail`} label="Retail price (MSRP)" value={retailPrice} onChange={setRetailPrice} prefix="$" suffix="per unit" />}
          <NumberField id={`${id}-retailer`} label="Retailer margin" hint="50% is keystone: the retailer doubles your price" value={retailerMargin} onChange={setRetailerMargin} suffix="%" />
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The starting numbers are example values, not Spark data. Replace them with your own.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        {result ? (
          <>
            <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Wholesale price</p>
              <p className="mt-2 text-4xl font-bold">{usd(result.wholesalePrice)}</p>
              <p className="mt-2 text-sm text-white/60">{mode === 'cost' ? `Suggested retail price ${usd(result.retailPrice)}` : `From a ${usd(result.retailPrice)} retail price`}</p>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              {[
                ['Your profit per unit', usd(result.yourProfit)],
                ['Your margin', pct(result.yourMarginPct)],
                ['Your markup', pct(result.yourMarkupPct)],
                ['Retailer profit per unit', usd(result.retailerProfit)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-4"><dt className="text-xs text-white/45">{label}</dt><dd className="mt-1 text-xl font-semibold">{value}</dd></div>
              ))}
            </dl>
            {result.yourProfit < 0 && <p className="rounded-2xl border border-amber-300/20 bg-amber-300/[0.05] p-4 text-sm text-amber-100">At this retail price and retailer margin, the wholesale price is below your cost.</p>}
          </>
        ) : (
          <div className="rounded-3xl border border-amber-300/20 bg-amber-300/[0.05] p-6 text-sm leading-6 text-amber-100">Enter a unit cost, and margins from 0 to just under 100%.</div>
        )}
      </div>
    </div>
  );
}

export function WholesalePriceCalculatorPage() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <article>
          <header className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32">
            <div className="absolute inset-0 dot-grid opacity-25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_50%_-5%,rgba(6,182,212,0.15),transparent_65%)]" />
            <ScrollReveal className="relative z-10 mx-auto max-w-[960px] text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs text-cyan-200"><Calculator className="h-4 w-4" aria-hidden="true" /> Free inventory tool</div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Wholesale price calculator
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">from cost or from retail</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">Set a wholesale price from your unit cost and target margin, or work back from the retail price and the retailer's margin. See both sides' profit per unit.</p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28"><div className="mx-auto max-w-[1120px]"><WholesaleCalculator /></div></section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Wholesale pricing formula</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to calculate wholesale price</h2>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Wholesale price = cost ÷ (1 − your margin)<br />Retail price = wholesale ÷ (1 − retailer margin)<br /><br />Working back:<br />Wholesale price = retail × (1 − retailer margin)</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Pricing direct-to-consumer instead? Use the <Link to="/markup-calculator/" className={link}>markup calculator</Link>, and read <Link to="/blog/margin-vs-markup/" className={link}>margin vs markup</Link> if the two percentages keep getting mixed up.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Worked example (illustrative numbers)</p>
                  <ol className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">Cost.</span> A unit costs $12 landed in your warehouse.</li>
                    <li><span className="font-semibold text-white">Wholesale.</span> For a 45% margin: $12 ÷ 0.55 = $21.82. You make $9.82 a unit.</li>
                    <li><span className="font-semibold text-white">Retail.</span> The retailer wants 50% (keystone): $21.82 ÷ 0.50 = $43.64, so a $43.99 or $44.99 shelf price.</li>
                    <li><span className="font-semibold text-white">Check.</span> If the market only bears $39.99, the keystone wholesale price is $20.00 and your margin falls to 40%.</li>
                  </ol>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the spreadsheet</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Keep every wholesale account on its own price</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">Once you have the price, the work is charging it consistently. <Link to="/features/wholesale-suppliers/" className={link}>Spark wholesale</Link> holds it for you.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={60} className="mt-10 grid gap-4 md:grid-cols-3">
                {sparkCards.map(({ Icon, title, body }, index) => (
                  <RevealItem key={title} index={index}>
                    <article className="h-full rounded-3xl border border-violet-300/15 bg-violet-300/[0.03] p-6"><Icon className="h-5 w-5 text-violet-300" aria-hidden="true" /><h3 className="mt-6 text-lg font-semibold">{title}</h3><p className="mt-3 text-sm leading-6 text-[#8b95a8]">{body}</p></article>
                  </RevealItem>
                ))}
              </ScrollReveal>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.65fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Wholesale pricing FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Wholesale price questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Need landed cost first? Use the <Link to="/landed-cost-calculator/" className={link}>landed cost calculator</Link>. More tools on the <Link to="/tools/" className={link}>free tools page</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {wholesalePriceFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $150K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Price it right, then stock it right</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into monthly reorder recommendations, so wholesale orders ship from stock.</p>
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
