import { useId, useState } from 'react';
import { ArrowRight, CircleCheck, Download, Eye, Lock, Palette, Plus, Printer, ShoppingBag, Sparkles, Tags, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import ToolNextStep from '../agency/ToolNextStep';
import { lineSheetFaqs, lineSheetFields, summarizeLineSheet } from '../content/lineSheet';
import { fieldClass, rowLabelClass, rowListClass, rowWideClass, removeButtonWideClass } from '../components/toolForm';
import { ToolTextField } from '../components/ToolTextField';

export const LINE_SHEET_XLSX = '/templates/line-sheet-template.xlsx';

// Every card describes behavior already shipped in the Spark monorepo
// (B2BStoreMcpTools: store settings for name, logo, colors, sign-in to browse,
// show prices and a minimum order amount; customer logins see their own
// customer's prices and orders; invitations. PriceListMcpTools: price lists
// per customer or customer group, plus a default, with start and end dates).
// Keep it that way when editing.
const sparkCards = [
  { Icon: ShoppingBag, title: 'A B2B store instead of a PDF', body: 'Invite each retail customer to sign in and order from your catalog, so orders arrive as orders, not emails to retype.' },
  { Icon: Tags, title: 'Each customer sees their price', body: 'Price lists set what each customer or customer group pays, with start and end dates for seasonal pricing.' },
  { Icon: Lock, title: 'Minimums and private pricing', body: 'Set a minimum order amount, require sign-in to browse, and hide prices from anyone who is not a customer.' },
  { Icon: Palette, title: 'Your logo and colors', body: 'The store carries your name, logo and colors, and each customer can see their own past orders.' },
];

interface DraftStyle {
  key: number;
  sku: string;
  style: string;
  variant: string;
  wholesale: string;
  retail: string;
  casePack: string;
  orderQty: string;
}

// Example rows only. The page says so next to the form.
const exampleStyles: DraftStyle[] = [
  { key: 1, sku: 'CDL-08-FIG', style: 'Soy candle 8 oz', variant: 'Fig', wholesale: '11.00', retail: '24.00', casePack: '6', orderQty: '12' },
  { key: 2, sku: 'CDL-08-PIN', style: 'Soy candle 8 oz', variant: 'Pine', wholesale: '11.00', retail: '24.00', casePack: '6', orderQty: '6' },
  { key: 3, sku: 'MAT-BOX', style: 'Match box', variant: 'Black', wholesale: '3.50', retail: '6.00', casePack: '12', orderQty: '10' },
];

const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const money = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

function LineSheetBuilder() {
  const id = useId();
  const [header, setHeader] = useState({ brand: '', season: '', shipWindow: '', orderBy: '', terms: '', minimum: '250', buyer: '' });
  const [styles, setStyles] = useState<DraftStyle[]>(exampleStyles);
  const [nextKey, setNextKey] = useState(4);

  const setField = (name: keyof typeof header) => (value: string) => setHeader((current) => ({ ...current, [name]: value }));
  const setStyle = (key: number, name: keyof Omit<DraftStyle, 'key'>, value: string) => setStyles((current) => current.map((s) => (s.key === key ? { ...s, [name]: value } : s)));
  const addStyle = () => {
    setStyles((current) => [...current, { key: nextKey, sku: '', style: '', variant: '', wholesale: '', retail: '', casePack: '', orderQty: '' }]);
    setNextKey((k) => k + 1);
  };

  const order = summarizeLineSheet(
    styles.map((s) => ({ wholesale: Number(s.wholesale), retail: Number(s.retail), casePack: Number(s.casePack), orderQty: Number(s.orderQty) })),
    Number(header.minimum),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr] print:block">
      <div className="@container min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8 print:hidden">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Fill in your line sheet</p>
        <div className="mt-5 grid grid-cols-2 gap-4 @xl:grid-cols-3">
          <ToolTextField id={`${id}-brand`} label="Brand" value={header.brand} onChange={setField('brand')} />
          <ToolTextField id={`${id}-season`} label="Season or collection" placeholder="e.g. Fall 2027" value={header.season} onChange={setField('season')} />
          <ToolTextField id={`${id}-ship`} label="Ship window" placeholder="e.g. Aug to Sep" value={header.shipWindow} onChange={setField('shipWindow')} />
          <ToolTextField id={`${id}-orderby`} label="Order by" type="date" value={header.orderBy} onChange={setField('orderBy')} />
          <ToolTextField id={`${id}-terms`} label="Terms" placeholder="e.g. Net 30" value={header.terms} onChange={setField('terms')} />
          <ToolTextField id={`${id}-min`} label="Opening minimum ($)" type="number" value={header.minimum} onChange={setField('minimum')} />
        </div>
        <div className="mt-4">
          <ToolTextField id={`${id}-buyer`} label="Ordering store (for the order form)" placeholder="Store name, buyer, ship-to" value={header.buyer} onChange={setField('buyer')} />
        </div>

        <div className={`mt-6 ${rowListClass}`}>
          {styles.map((s, index) => (
            <fieldset key={s.key} className={rowWideClass}>
              <legend className="sr-only">Style {index + 1}</legend>
              <label className="col-span-6 block @lg:col-span-4"><span className={rowLabelClass}>SKU</span><input aria-label={`Style ${index + 1} SKU`} value={s.sku} onChange={(e) => setStyle(s.key, 'sku', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-4 block @lg:col-span-5"><span className={rowLabelClass}>Style</span><input aria-label={`Style ${index + 1} name`} value={s.style} onChange={(e) => setStyle(s.key, 'style', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-3 block @lg:col-span-3"><span className={rowLabelClass}>Variant</span><input aria-label={`Style ${index + 1} variant`} value={s.variant} onChange={(e) => setStyle(s.key, 'variant', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-3 block @lg:col-span-3"><span className={rowLabelClass}>Wholesale ($)</span><input aria-label={`Style ${index + 1} wholesale price`} type="number" min={0} step="0.01" inputMode="decimal" value={s.wholesale} onChange={(e) => setStyle(s.key, 'wholesale', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-3 block @lg:col-span-3"><span className={rowLabelClass}>MSRP ($)</span><input aria-label={`Style ${index + 1} suggested retail price`} type="number" min={0} step="0.01" inputMode="decimal" value={s.retail} onChange={(e) => setStyle(s.key, 'retail', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-2 block @lg:col-span-3"><span className={rowLabelClass}>Case pack</span><input aria-label={`Style ${index + 1} case pack`} type="number" min={0} inputMode="numeric" value={s.casePack} onChange={(e) => setStyle(s.key, 'casePack', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-2 block @lg:col-span-3"><span className={rowLabelClass}>Order qty</span><input aria-label={`Style ${index + 1} order quantity`} type="number" min={0} inputMode="numeric" value={s.orderQty} onChange={(e) => setStyle(s.key, 'orderQty', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <button type="button" onClick={() => setStyles((current) => current.filter((x) => x.key !== s.key))} aria-label={`Remove style ${index + 1}`} className={removeButtonWideClass}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </fieldset>
          ))}
          <button type="button" onClick={addStyle} className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/[0.08]">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add style
          </button>
        </div>
        <p className="mt-5 text-xs leading-5 text-amber-100/60">The candle and match box rows and the $250 minimum are example values. Leave the order quantities blank to send a plain line sheet. Nothing you type leaves your browser.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start print:static">
        <div className="overflow-x-auto rounded-2xl bg-white p-6 text-[13px] leading-5 text-slate-800 shadow-xl sm:p-8 print:rounded-none print:p-0 print:shadow-none" aria-label="Line sheet preview">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xl font-bold tracking-tight text-slate-900">{header.brand || 'Your brand'}</p>
              <p className="mt-1 text-slate-600">Line sheet{header.season ? `, ${header.season}` : ''}</p>
            </div>
            <dl className="grid grid-cols-[auto_auto] gap-x-3 text-right text-xs">
              <dt className="font-semibold">Ships</dt><dd>{header.shipWindow || '-'}</dd>
              <dt className="font-semibold">Order by</dt><dd>{header.orderBy || '-'}</dd>
              <dt className="font-semibold">Terms</dt><dd>{header.terms || '-'}</dd>
              <dt className="font-semibold">Opening min.</dt><dd>{Number(header.minimum) > 0 ? money(Number(header.minimum)) : 'None'}</dd>
            </dl>
          </div>
          {header.buyer && <div className="mt-4 text-xs"><p className="font-semibold uppercase tracking-wide text-slate-500">Order for</p><p className="mt-1">{header.buyer}</p></div>}
          <table className="mt-5 w-full text-left text-xs">
            <thead className="border-b border-slate-300 text-slate-500">
              <tr><th scope="col" className="py-2 pr-2 font-semibold">SKU</th><th scope="col" className="py-2 pr-2 font-semibold">Style</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Wholesale</th><th scope="col" className="py-2 pr-2 text-right font-semibold">MSRP</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Case</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Qty</th><th scope="col" className="py-2 text-right font-semibold">Total</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {styles.map((s, index) => {
                const row = order.rows[index];
                return (
                  <tr key={s.key}>
                    <td className="whitespace-nowrap py-2 pr-2 font-mono">{s.sku}</td>
                    <td className="py-2 pr-2">{s.style}{s.variant && <span className="text-slate-500">, {s.variant}</span>}</td>
                    <td className="py-2 pr-2 text-right">{s.wholesale === '' ? '' : money(Number(s.wholesale) || 0)}</td>
                    <td className="py-2 pr-2 text-right">{s.retail === '' ? '' : money(Number(s.retail) || 0)}</td>
                    <td className="py-2 pr-2 text-right">{s.casePack}</td>
                    <td className={`py-2 pr-2 text-right ${row.fullCases ? '' : 'font-semibold text-amber-700'}`}>{s.orderQty}</td>
                    <td className="py-2 text-right font-semibold">{row.lineTotal > 0 ? money(row.lineTotal) : ''}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <dl className="ml-auto mt-4 grid w-60 max-w-full grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-xs">
            <dt>Units</dt><dd className="text-right">{order.units}</dd>
            <dt className="border-t border-slate-300 pt-1 font-bold text-slate-900">Order total</dt><dd className="border-t border-slate-300 pt-1 text-right font-bold text-slate-900">{money(order.orderTotal)}</dd>
          </dl>
          <div className="mt-6 grid grid-cols-2 gap-6 text-[11px] text-slate-500">
            <p className="border-t border-slate-300 pt-1">Buyer signature</p>
            <p className="border-t border-slate-300 pt-1">Date</p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-5 print:hidden" aria-live="polite">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Order and pricing check</p>
          <ul className="mt-3 space-y-2 text-sm text-[#b8bfcc]">
            {order.orderTotal > 0 && (
              <li>{order.shortOfMinimum > 0 ? <span className="text-amber-200">{money(order.shortOfMinimum)} short of the {money(Number(header.minimum))} opening minimum.</span> : <span className="text-emerald-200">Meets the opening minimum.</span>}</li>
            )}
            {order.brokenCases > 0 && <li className="text-amber-200">{order.brokenCases === 1 ? '1 style is' : `${order.brokenCases} styles are`} not a whole number of cases.</li>}
            {styles.map((s, index) => {
              const row = order.rows[index];
              if (row.retailMarginPct === null) return null;
              return (
                <li key={s.key}>
                  <span className="font-mono text-white/80">{s.sku || `Style ${index + 1}`}</span>: retailer margin {row.retailMarginPct}% ({row.markupMultiple}x).{' '}
                  {row.keystone ? <span className="text-emerald-200">Keystone or better.</span> : <span className="text-amber-200">Below keystone.</span>}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row print:hidden">
          <button type="button" onClick={() => window.print()} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold">
            <Printer className="h-4 w-4" aria-hidden="true" /> Print or save as PDF
          </button>
          <a href={LINE_SHEET_XLSX} download className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold hover:bg-white/[0.08]">
            <Download className="h-4 w-4" aria-hidden="true" /> Download Excel template
          </a>
        </div>
      </div>
    </div>
  );
}

export function LineSheetTemplatePage() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white print:bg-white">
      <div className="print:hidden"><AgencyHeader /></div>
      <main>
        <article>
          <header className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32 print:hidden">
            <div className="absolute inset-0 dot-grid opacity-25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_50%_-5%,rgba(6,182,212,0.15),transparent_65%)]" />
            <ScrollReveal className="relative z-10 mx-auto max-w-[960px] text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs text-cyan-200">
                <Eye className="h-4 w-4" aria-hidden="true" /> Free template, no sign-up
              </div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Free line sheet template
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">and wholesale order form</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                List your styles with wholesale price, MSRP and case packs, and print a wholesale line sheet buyers can order from. Add quantities and it checks the retail margin, keystone pricing, full cases and your opening minimum. Or download the Excel line sheet.
              </p>
              <div className="mt-8 flex justify-center">
                <a href={LINE_SHEET_XLSX} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-6 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.14]">
                  <Download className="h-4 w-4" aria-hidden="true" /> Download the Excel template (.xlsx)
                </a>
              </div>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28 print:p-0">
            <div className="mx-auto max-w-[1180px]"><LineSheetBuilder /></div>
          </section>

          <ToolNextStep text="Emailing line sheets and retyping orders? Spark Inventory gives each wholesale customer a sign-in store with their own prices and your minimum order." />

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">What goes on a line sheet</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Everything a buyer needs to write the order</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">A line sheet is a working document, not a lookbook. Set the wholesale prices first with the <Link to="/wholesale-price-calculator/" className={link}>wholesale price calculator</Link>, and keep customer-specific prices in a <Link to="/price-list-template/" className={link}>price list</Link>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <ol className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {lineSheetFields.map((field, index) => (
                    <li key={field.name} className="flex gap-4 p-5">
                      <span className="font-mono text-xs text-cyan-300">{String(index + 1).padStart(2, '0')}</span>
                      <div><p className="text-sm font-semibold">{field.name}</p><p className="mt-1 text-sm leading-6 text-[#8b95a8]">{field.why}</p></div>
                    </li>
                  ))}
                </ol>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the template</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Let buyers order without the PDF</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A line sheet goes stale the day a price or a stock level changes. <Link to="/features/wholesale-suppliers/" className={link}>Spark Inventory for wholesale</Link> keeps the catalog, prices and orders in one place.</p>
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

          <section className="border-t border-white/[0.06] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.65fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Line sheet FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Line sheet questions</h2>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {lineSheetFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="border-t border-white/[0.06] px-6 py-20 text-center md:px-8 lg:py-24 print:hidden">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $150K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Sell what you have, reorder before you run out</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into live reorder recommendations and draft purchase orders, so the next order is in stock when it comes in.</p>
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
      <div className="print:hidden"><AgencyFooter /></div>
    </div>
  );
}
