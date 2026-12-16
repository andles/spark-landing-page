import { useId, useState } from 'react';
import { ArrowRight, BookOpenCheck, Calculator, CircleCheck, Layers, Plus, Scale, Sparkles, Trash2, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculateCosting, costingFaqs } from '../content/fifoLifo';

// Every card describes behavior already shipped in the Spark monorepo
// (ItemCostMethod FIFO default or Average per item; CostLayerService cost
// layers; SaleCostPoster relieves FIFO layers oldest first or the running
// average at shipment; COGS journal routed to QBO, Xero, Zoho Books). Spark
// has no LIFO; keep it that way when editing.
const sparkCards = [
  { Icon: Layers, title: 'Cost layers kept for you', body: 'Each receipt opens a cost layer at what you actually paid, so FIFO never needs a spreadsheet of purchase dates.' },
  { Icon: Scale, title: 'FIFO or average, per item', body: 'Items use FIFO by default. Switch any item to average cost and Spark blends its open layers into one running average.' },
  { Icon: Truck, title: 'Costed when it ships', body: 'When a sale ships, Spark relieves the cost from the oldest layers first, or at the running average, so cost of goods matches what left the shelf.' },
  { Icon: BookOpenCheck, title: 'Posted to your books', body: 'Cost of goods sold posts to QuickBooks Online, Xero or Zoho Books when one is connected, so your ledger and your stock agree.' },
];

interface DraftLayer { key: number; label: string; units: string; unitCost: string }

// Example values only. The page says so next to the inputs.
const exampleLayers: DraftLayer[] = [
  { key: 1, label: 'Beginning inventory', units: '100', unitCost: '10' },
  { key: 2, label: 'Purchase 1', units: '200', unitCost: '12' },
  { key: 3, label: 'Purchase 2', units: '100', unitCost: '15' },
];

const usd = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const inputClass = 'w-full rounded-lg border border-white/[0.1] bg-[#06080d] px-3 py-2 text-sm text-white outline-none focus:border-cyan-300/50';
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';

function CostingCalculator() {
  const id = useId();
  const [layers, setLayers] = useState<DraftLayer[]>(exampleLayers);
  const [unitsSold, setUnitsSold] = useState('250');
  const [nextKey, setNextKey] = useState(4);
  const setLayer = (key: number, name: 'units' | 'unitCost', value: string) => setLayers((current) => current.map((l) => (l.key === key ? { ...l, [name]: value } : l)));
  const addLayer = () => {
    setLayers((current) => [...current, { key: nextKey, label: `Purchase ${current.length}`, units: '', unitCost: '' }]);
    setNextKey((k) => k + 1);
  };
  const removeLayer = (key: number) => setLayers((current) => current.filter((l) => l.key !== key));

  const outcome = calculateCosting(layers.map((l) => ({ units: Number(l.units === '' ? Number.NaN : l.units), unitCost: Number(l.unitCost === '' ? Number.NaN : l.unitCost) })), unitsSold === '' ? 0 : Number(unitsSold));
  const methods = outcome.ok
    ? [
        { name: 'FIFO', note: 'Oldest costs sold first', ...outcome.fifo },
        { name: 'LIFO', note: 'Newest costs sold first', ...outcome.lifo },
        { name: 'Weighted average', note: `${usd(outcome.averageCost)} per unit`, ...outcome.average },
      ]
    : [];

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Stock available, oldest first</p>
        <div className="mt-4 space-y-3">
          {layers.map((layer, index) => (
            <fieldset key={layer.key} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2 rounded-xl border border-white/[0.06] p-3">
              <legend className="px-1 text-xs text-white/55">{index === 0 ? 'Beginning inventory' : `Purchase ${index}`}</legend>
              <label className="block"><span className="text-[11px] text-white/45">Units</span><input aria-label={`Layer ${index + 1} units`} type="number" min={0} inputMode="numeric" value={layer.units} onChange={(e) => setLayer(layer.key, 'units', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
              <label className="block"><span className="text-[11px] text-white/45">Cost per unit ($)</span><input aria-label={`Layer ${index + 1} cost per unit`} type="number" min={0} step="0.01" inputMode="decimal" value={layer.unitCost} onChange={(e) => setLayer(layer.key, 'unitCost', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
              <button type="button" onClick={() => removeLayer(layer.key)} aria-label={`Remove layer ${index + 1}`} className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.1] text-white/50 hover:text-white"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
            </fieldset>
          ))}
          <button type="button" onClick={addLayer} className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/[0.08]"><Plus className="h-4 w-4" aria-hidden="true" /> Add purchase</button>
        </div>
        <div className="mt-6">
          <NumberField id={`${id}-sold`} label="Units sold in the period" value={unitsSold} onChange={setUnitsSold} suffix="units" />
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The starting numbers are example values, not Spark data. Replace them with your own.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        {outcome.ok ? (
          <>
            <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Goods available for sale</p>
              <p className="mt-2 text-3xl font-bold">{usd(outcome.totalCost)}<span className="ml-2 text-base font-medium text-white/50">{outcome.totalUnits.toLocaleString('en-US')} units</span></p>
              <p className="mt-2 text-sm text-white/60">{outcome.unitsSold.toLocaleString('en-US')} sold, {outcome.endingUnits.toLocaleString('en-US')} left in ending inventory.</p>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#090d15]">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-white/45"><tr><th scope="col" className="px-4 py-3 font-medium">Method</th><th scope="col" className="px-4 py-3 text-right font-medium">Cost of goods sold</th><th scope="col" className="px-4 py-3 text-right font-medium">Ending inventory</th></tr></thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {methods.map((m) => (
                    <tr key={m.name}><th scope="row" className="px-4 py-3 font-semibold">{m.name}<span className="block text-xs font-normal text-white/45">{m.note}</span></th><td className="px-4 py-3 text-right">{usd(m.cogs)}</td><td className="px-4 py-3 text-right">{usd(m.endingInventory)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs leading-5 text-white/45">Periodic costing. COGS + ending inventory = goods available for sale under every method. The gap between FIFO and LIFO COGS is {usd(Math.abs(outcome.lifo.cogs - outcome.fifo.cogs))}.</p>
          </>
        ) : (
          <div className="rounded-3xl border border-amber-300/20 bg-amber-300/[0.05] p-6 text-sm leading-6 text-amber-100">
            {outcome.reason === 'oversold' ? `You can't sell more than the ${outcome.totalUnits.toLocaleString('en-US')} units available. Add a purchase or lower units sold.` : 'Enter at least one layer of stock with units and a cost.'}
          </div>
        )}
      </div>
    </div>
  );
}

export function FifoLifoCalculatorPage() {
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
                FIFO and LIFO calculator
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">plus weighted average cost</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Enter your beginning inventory, each purchase and the units you sold. See cost of goods sold and ending inventory under FIFO, LIFO and weighted average, side by side.
              </p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28">
            <div className="mx-auto max-w-[1120px]"><CostingCalculator /></div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Inventory costing methods</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to calculate FIFO, LIFO and average cost</h2>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">FIFO COGS = units sold, costed oldest layer first<br />LIFO COGS = units sold, costed newest layer first<br />Average cost = total cost ÷ total units<br /><br />Ending inventory = goods available − COGS</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Which one should you use, and what does it do to taxes? Read <Link to="/blog/fifo-vs-lifo/" className={link}>FIFO vs LIFO</Link>. Then check the period with the <Link to="/ending-inventory-calculator/" className={link}>ending inventory calculator</Link>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Worked example (illustrative numbers)</p>
                  <ol className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">Available.</span> 100 units at $10, 200 at $12 and 100 at $15: 400 units costing $4,900. You sold 250.</li>
                    <li><span className="font-semibold text-white">FIFO.</span> 100 × $10 + 150 × $12 = $2,800 COGS. Ending inventory $2,100.</li>
                    <li><span className="font-semibold text-white">LIFO.</span> 100 × $15 + 150 × $12 = $3,300 COGS. Ending inventory $1,600.</li>
                    <li><span className="font-semibold text-white">Weighted average.</span> $4,900 ÷ 400 = $12.25 a unit. 250 × $12.25 = $3,062.50 COGS. Ending inventory $1,837.50.</li>
                  </ol>
                  <p className="mt-5 text-xs leading-5 text-white/45">With rising costs, LIFO reports $500 more cost of goods sold than FIFO here, and $500 less gross profit.</p>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the spreadsheet</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">FIFO costing without tracking layers by hand</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">Working out layers once a year is fine. Doing it per sale is what an inventory system is for. <Link to="/features/accounting/" className={link}>Spark Inventory accounting</Link> keeps the layers as stock comes in and goes out.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Costing FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">FIFO, LIFO and average cost questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Adding freight and duty to unit cost first? Use the <Link to="/landed-cost-calculator/" className={link}>landed cost calculator</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {costingFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $150K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Cost it right, then buy it right</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into monthly reorder recommendations, so less cash sits in old cost layers.</p>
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
