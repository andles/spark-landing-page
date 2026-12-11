import { useId, useState } from 'react';
import { ArrowRight, BarChart3, Calculator, CalendarRange, CircleCheck, Coins, LineChart, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculateStockToSales, stockToSalesFaqs } from '../content/stockToSales';

type Field = 'bomInventory' | 'eomInventory' | 'sales' | 'plannedSales' | 'targetRatio';
const fields: { name: Field; label: string; hint: string; prefix?: string; suffix: string }[] = [
  { name: 'bomInventory', label: 'Inventory at the start of the month', hint: 'Beginning-of-month (BOM) stock value.', prefix: '$', suffix: 'BOM' },
  { name: 'sales', label: 'Sales for the month', hint: 'Valued the same way as the inventory (cost or retail).', prefix: '$', suffix: 'sales' },
  { name: 'eomInventory', label: 'Inventory at the end of the month', hint: 'Optional. Gives the inventory-to-sales ratio.', prefix: '$', suffix: 'EOM' },
  { name: 'plannedSales', label: 'Planned sales next month', hint: 'Optional. For planning next month’s stock.', prefix: '$', suffix: 'plan' },
  { name: 'targetRatio', label: 'Target stock-to-sales ratio', hint: 'Optional. The ratio you want to start next month with.', suffix: 'ratio' },
];

// Every card describes behavior already shipped in the Spark monorepo
// (inventory value at cost; Demand ESP per-SKU forecasts; days of supply per
// item; monthly reorder recommendations); keep it that way when editing.
const sparkCards = [
  { Icon: Coins, title: 'Inventory value, always current', body: 'Spark values your stock at cost as it is received, sold and adjusted, so the inventory side of the ratio is never a guess.' },
  { Icon: LineChart, title: 'A forecast for every SKU', body: 'Demand ESP forecasts each item from your sales history, with seasonal curves, instead of one plan for the whole store.' },
  { Icon: CalendarRange, title: 'Days of supply per item', body: 'See how many days each item will last at its expected sales, so you can spot the items that drive a high ratio.' },
  { Icon: BarChart3, title: 'Buy to the plan', body: 'Monthly reorder recommendations turn the forecast into what to order, item by item.' },
];

const ratio = (value: number) => value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const usd = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';

// Example values only. The page says so next to the inputs.
const example: Record<Field, string> = { bomInventory: '60000', eomInventory: '54000', sales: '20000', plannedSales: '24000', targetRatio: '3' };

function StockToSalesCalculator() {
  const id = useId();
  const [values, setValues] = useState(example);
  const toNumber = (v: string) => (v === '' ? Number.NaN : Number(v));
  const outcome = calculateStockToSales({
    bomInventory: toNumber(values.bomInventory),
    eomInventory: toNumber(values.eomInventory),
    sales: toNumber(values.sales),
    plannedSales: toNumber(values.plannedSales),
    targetRatio: toNumber(values.targetRatio),
  });
  const result = outcome.ok ? outcome.result : null;
  const bom = toNumber(values.bomInventory);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">One month of stock and sales</p>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          {fields.map((f) => (
            <NumberField key={f.name} id={`${id}-${f.name}`} label={f.label} hint={f.hint} value={values[f.name]} onChange={(v) => setValues((current) => ({ ...current, [f.name]: v }))} prefix={f.prefix} suffix={f.suffix} />
          ))}
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The starting numbers are example values, not Spark data. Replace them with last month’s figures.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6 sm:p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Stock-to-sales ratio</p>
          {result ? (
            <>
              <p className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">{ratio(result.stockToSales)}</p>
              <p className="mt-3 text-sm text-white/65">You started the month with {ratio(result.stockToSales)} times what you sold in it.</p>
            </>
          ) : (
            <p className="mt-3 text-sm leading-6 text-white/60">{!outcome.ok && outcome.reason === 'no-sales' ? 'Enter sales above zero to see the ratio.' : 'Enter the start-of-month inventory and the month’s sales to see the ratio.'}</p>
          )}
        </div>
        {result && (
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-5">
              <p className="text-xs text-white/50">Inventory-to-sales ratio</p>
              <p className="mt-2 text-2xl font-semibold">{result.inventoryToSales === null ? 'n/a' : ratio(result.inventoryToSales)}</p>
              <p className="mt-1 text-xs text-white/40">Average inventory ÷ sales</p>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-5">
              <p className="text-xs text-white/50">Stock needed next month</p>
              <p className="mt-2 text-2xl font-semibold">{result.plannedBomInventory === null ? 'n/a' : usd(result.plannedBomInventory)}</p>
              <p className="mt-1 text-xs text-white/40">{result.plannedBomInventory === null ? 'Add planned sales and a target' : `${result.plannedBomInventory - bom >= 0 ? '+' : ''}${usd(result.plannedBomInventory - bom)} vs this month’s start`}</p>
            </div>
          </div>
        )}
        <p className="text-xs leading-5 text-white/45">Stock-to-sales = BOM inventory ÷ monthly sales. Inventory-to-sales = average inventory ÷ monthly sales.</p>
      </div>
    </div>
  );
}

export function StockToSalesRatioCalculatorPage() {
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
                Stock to sales ratio calculator
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">and the inventory to sales ratio</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Enter a month’s starting inventory and sales to get your stock-to-sales and inventory-to-sales ratios. Then plan how much stock to start next month with.
              </p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28">
            <div className="mx-auto max-w-[1120px]"><StockToSalesCalculator /></div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">The formulas</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to calculate the stock-to-sales ratio</h2>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Stock-to-sales = BOM inventory ÷ monthly sales<br /><br />Inventory-to-sales = average inventory ÷ monthly sales<br />Average inventory = (BOM + EOM) ÷ 2<br /><br />Planned BOM stock = target ratio × planned sales</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Value inventory and sales the same way, both at cost or both at retail. Looking at a whole year instead? Use the <Link to="/inventory-turnover-calculator/" className={link}>inventory turnover calculator</Link>, or the <Link to="/weeks-of-supply-calculator/" className={link}>weeks of supply calculator</Link> to see how long stock will last.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Worked example (illustrative numbers)</p>
                  <ol className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">1. Stock-to-sales.</span> $60,000 of stock on the first of the month and $20,000 of sales: 60,000 ÷ 20,000 = 3.0.</li>
                    <li><span className="font-semibold text-white">2. Inventory-to-sales.</span> The month ends with $54,000, so average inventory is $57,000: 57,000 ÷ 20,000 = 2.85.</li>
                    <li><span className="font-semibold text-white">3. Plan next month.</span> Sales planned at $24,000 and a target ratio of 3.0 means starting the month with $72,000 of stock.</li>
                    <li><span className="font-semibold text-white">4. What to buy.</span> You end this month with $54,000, so about $18,000 more needs to arrive by the first, less anything already on order.</li>
                  </ol>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past one ratio</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Plan stock item by item</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">One ratio for the whole business hides the items with months of stock behind the ones about to run out. <Link to="/demand-forecasting-software/" className={link}>Spark Inventory’s forecasting</Link> plans each SKU on its own sales.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Stock-to-sales FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Stock-to-sales ratio questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Need the month’s end figure? The <Link to="/ending-inventory-calculator/" className={link}>ending inventory calculator</Link> works it out.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {stockToSalesFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $250K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Carry the stock you will sell</h2>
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
