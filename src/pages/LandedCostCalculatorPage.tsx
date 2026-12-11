import { useId, useState } from 'react';
import { ArrowRight, Calculator, CircleCheck, Layers, Plus, Receipt, Ship, Sparkles, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculateLandedCost, landedCostFaqs, type AllocationMethod } from '../content/landedCost';

const methods: { method: AllocationMethod; label: string; note: string }[] = [
  { method: 'value', label: 'By value', note: 'Each line carries freight, insurance and fees in proportion to its share of the product value.' },
  { method: 'quantity', label: 'By quantity', note: 'Each unit carries the same share of freight, insurance and fees, whatever it cost.' },
];

type Charge = 'freight' | 'insurance' | 'dutyRatePct' | 'other';
const chargeFields: { name: Charge; label: string; hint: string; prefix?: string; suffix: string }[] = [
  { name: 'freight', label: 'Freight', hint: 'Ocean, air or truck freight for the whole shipment, plus delivery to your warehouse.', prefix: '$', suffix: 'shipment' },
  { name: 'insurance', label: 'Insurance', hint: 'Cargo insurance for the shipment.', prefix: '$', suffix: 'shipment' },
  { name: 'dutyRatePct', label: 'Duty rate', hint: 'Charged on each line’s product value. Look it up by tariff code.', suffix: '% of value' },
  { name: 'other', label: 'Broker, port and other fees', hint: 'Customs broker, terminal handling, inspection and similar charges.', prefix: '$', suffix: 'shipment' },
];

interface LineInput {
  key: number;
  name: string;
  quantity: string;
  unitCost: string;
}

// Every card describes behavior already shipped in the Spark monorepo
// (delivery receipt expenses allocated by quantity or amount, cost layers
// priced from cost + expense, COGS from sales, Demand ESP); keep it that way
// when editing.
const sparkCards = [
  { Icon: Receipt, title: 'Expenses on the receipt', body: 'Add freight, duty and other charges to a received purchase order and spread them across its lines by quantity or by amount.' },
  { Icon: Layers, title: 'Stock valued at landed cost', body: 'Received stock enters Spark’s cost layers at landed cost, so inventory value reflects what it really cost to bring in.' },
  { Icon: Ship, title: 'Margins on the full cost', body: 'Cost of goods sold comes from those cost layers, so margin on every sale includes the freight and duty behind it.' },
  { Icon: Sparkles, title: 'Order to forecast', body: 'Demand ESP forecasts each SKU, so reorder recommendations size the next shipment to expected demand instead of guesswork.' },
];

const usd = (value: number, digits = 2) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: digits, maximumFractionDigits: digits });
const pct = (value: number | null) => (value === null ? 'n/a' : `${value.toLocaleString('en-US', { maximumFractionDigits: 1 })}%`);
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const cellInput = 'w-full rounded-lg border border-white/[0.1] bg-[#06080d] px-3 py-2 text-sm text-white outline-none focus:border-cyan-300/50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none';

// Example values only. The page says so next to the inputs.
const exampleLines: LineInput[] = [
  { key: 1, name: 'Ceramic mug', quantity: '1200', unitCost: '3.20' },
  { key: 2, name: 'Glass carafe', quantity: '300', unitCost: '11.50' },
  { key: 3, name: 'Gift box set', quantity: '150', unitCost: '24.00' },
];
const exampleCharges: Record<Charge, string> = { freight: '1450', insurance: '45', dutyRatePct: '6', other: '310' };
const MAX_LINES = 8;

function LandedCostCalculator() {
  const id = useId();
  const [lines, setLines] = useState(exampleLines);
  const [charges, setCharges] = useState(exampleCharges);
  const [method, setMethod] = useState<AllocationMethod>('value');
  const toNumber = (v: string) => (v === '' ? Number.NaN : Number(v));
  const methodNote = methods.find((m) => m.method === method)?.note ?? '';

  const outcome = calculateLandedCost(
    lines.map((l) => ({ name: l.name || 'Unnamed item', quantity: toNumber(l.quantity), unitCost: toNumber(l.unitCost) })),
    { freight: toNumber(charges.freight), insurance: toNumber(charges.insurance), dutyRatePct: toNumber(charges.dutyRatePct), other: toNumber(charges.other) },
    method,
  );
  const result = outcome.ok ? outcome.result : null;

  const updateLine = (key: number, patch: Partial<LineInput>) => setLines((current) => current.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  const addLine = () => setLines((current) => (current.length >= MAX_LINES ? current : [...current, { key: Math.max(0, ...current.map((l) => l.key)) + 1, name: '', quantity: '', unitCost: '' }]));
  const removeLine = (key: number) => setLines((current) => (current.length <= 1 ? current : current.filter((l) => l.key !== key)));

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Products in the shipment</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[460px] text-left text-sm">
              <thead>
                <tr className="text-xs text-white/50">
                  <th scope="col" className="pb-2 font-medium">Item</th>
                  <th scope="col" className="w-28 pb-2 pl-2 font-medium">Units</th>
                  <th scope="col" className="w-32 pb-2 pl-2 font-medium">Unit cost ($)</th>
                  <th scope="col" className="w-10 pb-2"><span className="sr-only">Remove</span></th>
                </tr>
              </thead>
              <tbody>
                {lines.map((l, index) => (
                  <tr key={l.key}>
                    <td className="py-1.5"><input aria-label={`Item ${index + 1} name`} value={l.name} onChange={(e) => updateLine(l.key, { name: e.target.value })} className={cellInput} placeholder="Item name" /></td>
                    <td className="py-1.5 pl-2"><input aria-label={`Item ${index + 1} units`} type="number" inputMode="decimal" min={0} step="any" value={l.quantity} onChange={(e) => updateLine(l.key, { quantity: e.target.value })} className={cellInput} /></td>
                    <td className="py-1.5 pl-2"><input aria-label={`Item ${index + 1} unit cost in dollars`} type="number" inputMode="decimal" min={0} step="any" value={l.unitCost} onChange={(e) => updateLine(l.key, { unitCost: e.target.value })} className={cellInput} /></td>
                    <td className="py-1.5 pl-2 text-right">
                      <button type="button" onClick={() => removeLine(l.key)} disabled={lines.length <= 1} aria-label={`Remove item ${index + 1}`} className="rounded-lg p-2 text-white/45 hover:text-white disabled:opacity-30"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" onClick={addLine} disabled={lines.length >= MAX_LINES} className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/80 hover:text-white disabled:opacity-40"><Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add item</button>

          <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Shipment charges</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {chargeFields.map((f) => (
              <NumberField key={f.name} id={`${id}-${f.name}`} label={f.label} hint={f.hint} value={charges[f.name]} onChange={(v) => setCharges((current) => ({ ...current, [f.name]: v }))} prefix={f.prefix} suffix={f.suffix} />
            ))}
          </div>

          <fieldset className="mt-8">
            <legend className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Spread freight, insurance and fees</legend>
            <div className="mt-4 grid grid-cols-2 gap-2" role="radiogroup">
              {methods.map((m) => (
                <button key={m.method} type="button" role="radio" aria-checked={method === m.method} onClick={() => setMethod(m.method)} className={`rounded-xl border px-2 py-3 text-sm font-semibold transition-colors ${method === m.method ? 'border-cyan-300/60 bg-cyan-300/[0.1] text-white' : 'border-white/[0.1] bg-white/[0.02] text-white/60 hover:text-white'}`}>
                  {m.label}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs leading-5 text-white/45">{methodNote}</p>
          </fieldset>
          <p className="mt-6 text-xs leading-5 text-amber-100/60">The starting numbers are example values, not Spark data. Replace them with one shipment of your own.</p>
        </div>

        <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
          <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6 sm:p-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Total landed cost</p>
            {result ? (
              <>
                <p className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">{usd(result.landedTotal, 0)}</p>
                <p className="mt-3 text-sm text-white/65">{pct(result.upliftPct)} on top of the supplier price</p>
              </>
            ) : (
              <p className="mt-3 text-sm leading-6 text-white/60">
                {!outcome.ok && outcome.reason === 'no-units' ? 'Add at least one item with units to see its landed cost.' : 'Enter every figure as zero or more to see the result.'}
              </p>
            )}
          </div>
          {result && (
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Product value', value: usd(result.productValue, 0) },
                { label: 'Duty', value: usd(result.duty, 0) },
                { label: 'Freight, insurance and fees', value: usd(result.shipmentCharges, 0) },
                { label: 'Units received', value: result.lines.reduce((s, l) => s + l.quantity, 0).toLocaleString('en-US') },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-5">
                  <p className="text-xs text-white/50">{stat.label}</p>
                  <p className="mt-2 text-2xl font-semibold">{stat.value}</p>
                </div>
              ))}
            </div>
          )}
          <p className="text-xs leading-5 text-white/45">Landed cost = product cost + freight + insurance + duty + other charges. Duty is charged on product value.</p>
        </div>
      </div>

      {result && (
        <div className="overflow-x-auto rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8" aria-live="polite">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Landed cost per unit</p>
          <table className="mt-4 w-full min-w-[620px] text-sm">
            <thead>
              <tr className="text-xs text-white/50">
                <th scope="col" className="pb-3 text-left font-medium">Item</th>
                <th scope="col" className="pb-3 text-right font-medium">Supplier price</th>
                <th scope="col" className="pb-3 text-right font-medium">Charges</th>
                <th scope="col" className="pb-3 text-right font-medium">Duty</th>
                <th scope="col" className="pb-3 text-right font-medium">Landed per unit</th>
                <th scope="col" className="pb-3 text-right font-medium">Uplift</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {result.lines.map((l, index) => (
                <tr key={`${l.name}-${index}`}>
                  <td className="py-3 text-left text-white/85">{l.name}</td>
                  <td className="py-3 text-right tabular-nums text-white/70">{usd(l.unitCost)}</td>
                  <td className="py-3 text-right tabular-nums text-white/70">{usd(l.allocatedCharges / l.quantity)}</td>
                  <td className="py-3 text-right tabular-nums text-white/70">{usd(l.duty / l.quantity)}</td>
                  <td className="py-3 text-right font-semibold tabular-nums">{usd(l.landedUnitCost)}</td>
                  <td className="py-3 text-right tabular-nums text-white/70">{pct(l.upliftPct)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-xs leading-5 text-white/45">Charges and duty are shown per unit. Use the landed per unit figure as the item’s cost in your inventory records and pricing.</p>
        </div>
      )}
    </div>
  );
}

export function LandedCostCalculatorPage() {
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
                Landed cost calculator
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">with the formula and cost per unit</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Enter a shipment’s products, freight, insurance, duty and fees. Get the landed cost of every unit, split by value or by quantity, so prices and margins rest on what stock really cost.
              </p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28">
            <div className="mx-auto max-w-[1120px]"><LandedCostCalculator /></div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">The formula</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to calculate landed cost</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Add up everything you paid to get the goods onto your shelf, then divide by the units that arrived.</p>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Landed cost = product cost + freight + insurance + duty + other charges<br /><br />Landed cost per unit = landed cost ÷ units received<br />Duty = product value × duty rate<br />Line share (by value) = line value ÷ shipment value<br />Line share (by quantity) = line units ÷ shipment units</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Price from the landed figure, not the supplier price. The <Link to="/markup-calculator/" className={link}>markup calculator</Link> turns it into a selling price, and <a href="/blog/how-to-calculate-selling-price/" className={link}>how to calculate selling price</a> covers channel fees and carrying cost.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Worked example (illustrative numbers)</p>
                  <ol className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">1. Product cost.</span> 1,000 units at $8.00 from the supplier: $8,000.</li>
                    <li><span className="font-semibold text-white">2. Duty.</span> A 5% duty rate on the $8,000 product value: $400.</li>
                    <li><span className="font-semibold text-white">3. Shipment charges.</span> $900 freight, $60 insurance and $240 of broker and port fees: $1,200.</li>
                    <li><span className="font-semibold text-white">4. Landed cost.</span> 8,000 + 400 + 1,200 = $9,600, or $9.60 a unit: 20% above the supplier price.</li>
                  </ol>
                  <p className="mt-5 text-xs leading-5 text-white/45">Priced at double the $8.00 supplier price, this item sells for $16.00 and looks like $8.00 of margin (50%). On its real $9.60 cost, it earns $6.40, a 40% margin.</p>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Skip the spreadsheet</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Record landed cost where the stock is received</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">Working it out once is useful; carrying it into every stock value and margin is the point. <Link to="/features/purchasing/" className={link}>Spark Inventory purchasing</Link> does that on the receipt.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Landed cost FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Landed cost, duty and allocation questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Raising the purchase order first? Start from the free <Link to="/purchase-order-template/" className={link}>purchase order template</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {landedCostFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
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
