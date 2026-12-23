import { useId, useState } from 'react';
import { ArrowRight, CalendarRange, CircleCheck, Download, Layers, Plus, Sparkles, Tags, Trash2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { priceList, priceListCsv, priceListFaqs } from '../content/priceList';

export const PRICE_LIST_TEMPLATE_XLSX = '/templates/price-list-template.xlsx';

// Every card describes behavior already shipped in the Spark monorepo
// (PriceListMcpTools: customer price lists with validFrom/validUntil, assigned
// to a customer or customer group by priority, resolved by
// CustomerPriceResolver; ItemPricingMcpTools volume price tiers). Keep it so.
const sparkCards = [
  { Icon: Users, title: 'A price list per customer or group', body: 'Assign a price list to one customer or a whole customer group, in priority order, and orders pick up the right price.' },
  { Icon: CalendarRange, title: 'Dated lists', body: 'Give each list a valid-from and valid-until date, so a new price list starts and the old one stops on the day you choose.' },
  { Icon: Layers, title: 'Volume price tiers', body: 'Set lower unit prices from a minimum quantity up on any item, alongside the customer price lists.' },
];

interface DraftLine { key: number; sku: string; description: string; unit: string; listPrice: string }

// Example rows only. The page says so next to the form.
const exampleLines: DraftLine[] = [
  { key: 1, sku: 'TEE-BLK-M', description: 'Cotton tee, black, medium', unit: 'each', listPrice: '18' },
  { key: 2, sku: 'MUG-12', description: 'Ceramic mug, 12 oz', unit: 'case of 6', listPrice: '42.50' },
  { key: 3, sku: 'CAP-NAVY', description: 'Cap, navy', unit: 'each', listPrice: '14' },
];

const usd = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const inputClass = 'w-full rounded-lg border border-white/[0.1] bg-[#06080d] px-3 py-2 text-sm text-white outline-none focus:border-cyan-300/50';
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const num = (value: string) => (value === '' ? Number.NaN : Number(value));

function PriceListBuilder() {
  const id = useId();
  const [lines, setLines] = useState<DraftLine[]>(exampleLines);
  const [nextKey, setNextKey] = useState(4);
  const [discount, setDiscount] = useState('30');
  const [breakQty, setBreakQty] = useState('100');
  const [breakPct, setBreakPct] = useState('5');
  const setLine = (key: number, name: keyof Omit<DraftLine, 'key'>, value: string) => setLines((current) => current.map((l) => (l.key === key ? { ...l, [name]: value } : l)));
  const rows = priceList(lines.map((l) => ({ sku: l.sku, description: l.description, unit: l.unit, listPrice: num(l.listPrice) })), num(discount), num(breakPct));
  const bq = num(breakQty);
  const download = () => {
    if (!rows) return;
    const url = URL.createObjectURL(new Blob([priceListCsv(rows, bq)], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'price-list.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <div className="grid grid-cols-3 gap-3">
          <label htmlFor={`${id}-d`} className="block"><span className="text-xs font-medium text-white/70">Discount %</span><input id={`${id}-d`} type="number" min={0} max={99} inputMode="decimal" value={discount} onChange={(e) => setDiscount(e.target.value)} className={`mt-1.5 ${inputClass}`} /></label>
          <label htmlFor={`${id}-bq`} className="block"><span className="text-xs font-medium text-white/70">Break qty</span><input id={`${id}-bq`} type="number" min={0} inputMode="numeric" value={breakQty} onChange={(e) => setBreakQty(e.target.value)} className={`mt-1.5 ${inputClass}`} /></label>
          <label htmlFor={`${id}-bp`} className="block"><span className="text-xs font-medium text-white/70">Break %</span><input id={`${id}-bp`} type="number" min={0} max={99} inputMode="decimal" value={breakPct} onChange={(e) => setBreakPct(e.target.value)} className={`mt-1.5 ${inputClass}`} /></label>
        </div>
        <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Products</p>
        <div className="mt-3 space-y-3">
          {lines.map((line, index) => (
            <fieldset key={line.key} className="grid grid-cols-2 gap-2 rounded-xl border border-white/[0.06] p-3 sm:grid-cols-[0.9fr_1.6fr_0.8fr_0.7fr_auto]">
              <legend className="sr-only">Product {index + 1}</legend>
              <input aria-label={`Product ${index + 1} SKU`} placeholder="SKU" value={line.sku} onChange={(e) => setLine(line.key, 'sku', e.target.value)} className={inputClass} />
              <input aria-label={`Product ${index + 1} description`} placeholder="Description" value={line.description} onChange={(e) => setLine(line.key, 'description', e.target.value)} className={inputClass} />
              <input aria-label={`Product ${index + 1} unit`} placeholder="Unit" value={line.unit} onChange={(e) => setLine(line.key, 'unit', e.target.value)} className={inputClass} />
              <input aria-label={`Product ${index + 1} list price`} placeholder="List $" type="number" min={0} step="0.01" inputMode="decimal" value={line.listPrice} onChange={(e) => setLine(line.key, 'listPrice', e.target.value)} className={inputClass} />
              <button type="button" onClick={() => setLines((c) => c.filter((l) => l.key !== line.key))} aria-label={`Remove product ${index + 1}`} className="col-span-2 flex h-9 w-9 items-center justify-center justify-self-end rounded-lg border border-white/[0.1] text-white/50 hover:text-white sm:col-span-1"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
            </fieldset>
          ))}
          <button type="button" onClick={() => { setLines((c) => [...c, { key: nextKey, sku: '', description: '', unit: '', listPrice: '' }]); setNextKey((k) => k + 1); }} className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/[0.08]"><Plus className="h-4 w-4" aria-hidden="true" /> Add product</button>
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The products and prices are example values, not Spark data. Nothing you type leaves your browser.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        {rows ? (
          <>
            <div className="overflow-x-auto rounded-2xl bg-white p-6 text-slate-800 shadow-xl">
              <p className="text-lg font-bold tracking-tight text-slate-900">PRICE LIST</p>
              <table className="mt-4 w-full min-w-[380px] text-left text-xs">
                <thead className="border-b border-slate-300 text-slate-500"><tr><th scope="col" className="py-2 pr-2 font-semibold">SKU</th><th scope="col" className="py-2 pr-2 font-semibold">Unit</th><th scope="col" className="py-2 pr-2 text-right font-semibold">List</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Your price</th><th scope="col" className="py-2 text-right font-semibold">{Number.isFinite(bq) && bq > 0 ? `${bq}+` : 'Break'}</th></tr></thead>
                <tbody className="divide-y divide-slate-200">
                  {rows.map((r, i) => (
                    <tr key={`${r.sku}-${i}`}><td className="py-2 pr-2"><span className="font-mono">{r.sku}</span><span className="block text-slate-500">{r.description}</span></td><td className="py-2 pr-2">{r.unit}</td><td className="py-2 pr-2 text-right">{usd(r.listPrice)}</td><td className="py-2 pr-2 text-right font-semibold">{usd(r.netPrice)}</td><td className="py-2 text-right">{usd(r.breakPrice)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={download} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold"><Download className="h-4 w-4" aria-hidden="true" /> Download as CSV</button>
              <a href={PRICE_LIST_TEMPLATE_XLSX} download className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold hover:bg-white/[0.08]"><Download className="h-4 w-4" aria-hidden="true" /> Excel template</a>
            </div>
          </>
        ) : (
          <div className="rounded-3xl border border-amber-300/20 bg-amber-300/[0.05] p-6 text-sm leading-6 text-amber-100">Discounts must be between 0 and 99%.</div>
        )}
      </div>
    </div>
  );
}

export function PriceListTemplatePage() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <article>
          <header className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32">
            <div className="absolute inset-0 dot-grid opacity-25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_50%_-5%,rgba(6,182,212,0.15),transparent_65%)]" />
            <ScrollReveal className="relative z-10 mx-auto max-w-[960px] text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs text-cyan-200"><Tags className="h-4 w-4" aria-hidden="true" /> Free template</div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Price list template
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">for wholesale and B2B</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">Build a price list with SKUs, units, list prices, a customer discount and a quantity break price. Download it as a CSV, or get the Excel template with the formulas already in it.</p>
              <div className="mt-8 flex justify-center"><a href={PRICE_LIST_TEMPLATE_XLSX} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-6 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.14]"><Download className="h-4 w-4" aria-hidden="true" /> Download the Excel template (.xlsx)</a></div>
            </ScrollReveal>
          </header>



          <section className="px-6 pb-20 md:px-8 lg:pb-28"><div className="mx-auto max-w-[1120px]"><PriceListBuilder /></div></section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">How to set it up</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">What goes on a price list</h2>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Your price = list price × (1 − customer discount)<br />Break price = your price × (1 − break discount)</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Keep one standard list and a copy per customer group, each with its own discount. To set the wholesale price in the first place, use the <Link to="/wholesale-price-calculator/" className={link}>wholesale price calculator</Link>; for the markup behind it, the <Link to="/markup-calculator/" className={link}>markup calculator</Link>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Checklist</p>
                  <ul className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">Header.</span> Your business, who the list is for, the currency, and valid-from and valid-until dates.</li>
                    <li><span className="font-semibold text-white">Lines.</span> SKU, description, unit of sale (each, case of 6) and list price.</li>
                    <li><span className="font-semibold text-white">Pricing.</span> The customer discount and any quantity break, with the break quantity in the column heading.</li>
                    <li><span className="font-semibold text-white">Terms.</span> Payment terms, minimum order, and whether tax and shipping are included.</li>
                  </ul>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the spreadsheet</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Price lists that apply themselves</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A PDF price list is only right until someone keys an order at the old price. <Link to="/features/wholesale-suppliers/" className={link}>Spark Inventory wholesale</Link> prices each customer from their list.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Price list FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Price list questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Need the order form too? Use the <Link to="/sales-order-template/" className={link}>sales order template</Link>. More tools on the <Link to="/tools/" className={link}>free tools page</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {priceListFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $150K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Keep every customer on the right price</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into monthly reorder recommendations, so orders pick up the right list without a lookup.</p>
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
