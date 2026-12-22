import { useId, useState } from 'react';
import { ArrowRight, Calculator, CircleCheck, Layers, Sparkles, Warehouse, Receipt } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculateRetailMethod, retailMethodFaqs } from '../content/retailMethod';

// Every card describes behavior already shipped in the Spark monorepo
// (InventoryInsightMcpTools.GetInventoryValue values on-hand stock from FIFO or
// average cost layers, per warehouse, matching the ledger's Inventory Asset;
// receiving purchase orders creates those layers). Keep it that way.
const sparkCards = [
  { Icon: Layers, title: 'Valued at actual cost', body: 'Spark values stock on hand from what you actually paid, using FIFO or average cost, so ending inventory is not an estimate.' },
  { Icon: Warehouse, title: 'Value by warehouse', body: 'See inventory value for each warehouse, ranked, as well as the total.' },
  { Icon: Receipt, title: 'Cost captured on receipt', body: 'Receiving a purchase order records the cost of each item as it comes in, which is what the valuation is built from.' },
];

const usd = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const num = (value: string) => (value === '' ? Number.NaN : Number(value));

function RetailMethodCalculator() {
  const id = useId();
  const [beginCost, setBeginCost] = useState('40000');
  const [beginRetail, setBeginRetail] = useState('80000');
  const [purchasesCost, setPurchasesCost] = useState('110000');
  const [purchasesRetail, setPurchasesRetail] = useState('170000');
  const [netSales, setNetSales] = useState('190000');
  const [markdowns, setMarkdowns] = useState('10000');
  const r = calculateRetailMethod({ beginCost: num(beginCost), beginRetail: num(beginRetail), purchasesCost: num(purchasesCost), purchasesRetail: num(purchasesRetail), netSales: num(netSales), markdowns: num(markdowns) });

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <NumberField id={`${id}-bc`} label="Beginning inventory at cost" value={beginCost} onChange={setBeginCost} prefix="$" suffix="cost" />
          <NumberField id={`${id}-br`} label="Beginning inventory at retail" value={beginRetail} onChange={setBeginRetail} prefix="$" suffix="retail" />
          <NumberField id={`${id}-pc`} label="Purchases at cost" hint="Net of returns, plus freight in" value={purchasesCost} onChange={setPurchasesCost} prefix="$" suffix="cost" />
          <NumberField id={`${id}-pr`} label="Purchases at retail" hint="Including markups" value={purchasesRetail} onChange={setPurchasesRetail} prefix="$" suffix="retail" />
          <NumberField id={`${id}-sales`} label="Net sales" hint="Sales less returns" value={netSales} onChange={setNetSales} prefix="$" suffix="retail" />
          <NumberField id={`${id}-md`} label="Markdowns" hint="Optional. Leave blank for none" value={markdowns} onChange={setMarkdowns} prefix="$" suffix="retail" />
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The numbers filled in are example values, not Spark data. Replace them with your own period.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        {r ? (
          <>
            <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Ending inventory at cost</p>
              <p className="mt-2 text-4xl font-bold">{usd(r.endingCost)}</p>
              <p className="mt-2 text-sm text-white/60">{usd(r.endingRetail)} at retail × {(r.costRatio * 100).toFixed(1)}% cost-to-retail ratio</p>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-4"><dt className="text-white/50">Cost of goods sold</dt><dd className="mt-1 text-lg font-semibold">{usd(r.cogs)}</dd></div>
              <div className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-4"><dt className="text-white/50">Goods available</dt><dd className="mt-1 text-lg font-semibold">{usd(r.availableCost)}</dd><dd className="text-xs text-white/45">{usd(r.availableRetail)} at retail</dd></div>
            </dl>
            <div className="rounded-3xl border border-violet-300/20 bg-violet-300/[0.04] p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-violet-300">Conventional (lower of cost or market)</p>
              <p className="mt-2 text-2xl font-bold">{usd(r.conventionalEndingCost)}</p>
              <p className="mt-2 text-sm text-white/60">Ratio {(r.conventionalRatio * 100).toFixed(1)}%, with markdowns left out of it. COGS {usd(r.conventionalCogs)}.</p>
            </div>
          </>
        ) : (
          <div className="rounded-3xl border border-amber-300/20 bg-amber-300/[0.05] p-6 text-sm leading-6 text-amber-100">Fill in cost and retail for beginning inventory and purchases, and net sales. Sales and markdowns can't be more than the goods available at retail.</div>
        )}
      </div>
    </div>
  );
}

export function RetailInventoryMethodCalculatorPage() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <article>
          <header className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32">
            <div className="absolute inset-0 dot-grid opacity-25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_50%_-5%,rgba(6,182,212,0.15),transparent_65%)]" />
            <ScrollReveal className="relative z-10 mx-auto max-w-[960px] text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs text-cyan-200"><Calculator className="h-4 w-4" aria-hidden="true" /> Free calculator</div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Retail inventory method
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">calculator and formula</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">Estimate the cost of ending inventory from retail prices, without counting it at cost. Enter your period below to get ending inventory, cost of goods sold, and the conventional (lower of cost or market) value.</p>
            </ScrollReveal>
          </header>


          <section className="px-6 pb-20 md:px-8 lg:pb-28"><div className="mx-auto max-w-[1120px]"><RetailMethodCalculator /></div></section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">The formula</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How the retail method works</h2>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Cost-to-retail ratio = goods available at cost ÷ goods available at retail<br />Ending retail = goods available at retail − sales − markdowns<br />Ending cost = ending retail × ratio</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">It is an estimate built on one average markup, so a physical count still settles the real number at least once a year. For valuing by cost layers instead, see the <Link to="/fifo-lifo-calculator/" className={link}>FIFO and LIFO calculator</Link>; for COGS from a count, the <Link to="/ending-inventory-calculator/" className={link}>ending inventory calculator</Link>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Example (illustrative)</p>
                  <ul className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">Available.</span> $40,000 + $110,000 = $150,000 at cost, and $80,000 + $170,000 = $250,000 at retail.</li>
                    <li><span className="font-semibold text-white">Ratio.</span> With $10,000 of markdowns, $150,000 ÷ $240,000 = 62.5%.</li>
                    <li><span className="font-semibold text-white">Ending.</span> $250,000 − $190,000 sales − $10,000 markdowns = $50,000 at retail, × 62.5% = $31,250 at cost.</li>
                  </ul>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the estimate</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Know the cost, not just the ratio</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">The retail method exists because counting stock at cost by hand is slow. <Link to="/features/warehousing/" className={link}>Spark Inventory</Link> keeps the cost of what is on hand as you receive and sell it.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={60} className="mt-10 grid gap-4 md:grid-cols-3">
                {sparkCards.map(({ Icon, title, body }, index) => (
                  <RevealItem key={title} index={index}><article className="h-full rounded-3xl border border-violet-300/15 bg-violet-300/[0.03] p-6"><Icon className="h-5 w-5 text-violet-300" aria-hidden="true" /><h3 className="mt-6 text-lg font-semibold">{title}</h3><p className="mt-3 text-sm leading-6 text-[#8b95a8]">{body}</p></article></RevealItem>
                ))}
              </ScrollReveal>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.65fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Retail method FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Retail inventory method questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Pricing at retail? Use the <Link to="/markup-calculator/" className={link}>markup calculator</Link>. More tools on the <Link to="/tools/" className={link}>free tools page</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {retailMethodFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $150K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Value stock at what it cost</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into monthly reorder recommendations, so ending inventory comes from real costs, not an average markup.</p>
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
