import { useId, useState } from 'react';
import { ArrowRight, CircleCheck, ClipboardCheck, Download, FileText, Plus, Printer, Sparkles, Tags, Trash2, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import ToolNextStep from '../agency/ToolNextStep';
import { calculateQuote, quoteFaqs, quoteFields, quoteValidUntil, quoteVsOthers } from '../content/quoteTemplate';
import { fieldClass, rowClass, rowListClass, rowLabelClass, removeButtonClass, textareaClass } from '../components/toolForm';
import { ToolTextField } from '../components/ToolTextField';

export const QUOTE_TEMPLATE_XLSX = '/templates/quote-template.xlsx';

// Every card describes behavior already shipped in the Spark monorepo
// (QuoteMcpTools.CreateQuote: lines priced from the customer's price book,
// numbered, saved open with nothing reserved, valid until a date that defaults
// to 15 days; UpdateQuoteStatus accepted or canceled; ConvertQuote into a draft
// sales order or invoice with the same lines). Keep it that way when editing.
const sparkCards = [
  { Icon: Tags, title: 'Priced from each customer’s price book', body: 'Start a quote and every line is priced for that customer automatically, so nobody quotes last year’s price.' },
  { Icon: FileText, title: 'Numbered, with an expiry', body: 'Each quote gets a number and a valid-until date, 15 days unless you set another.' },
  { Icon: ClipboardCheck, title: 'Accepted or declined, on record', body: 'Mark a quote accepted or canceled, so open quotes are easy to chase and old ones stay put.' },
  { Icon: Truck, title: 'Yes becomes an order in one step', body: 'Convert an accepted quote into a sales order or an invoice with the same lines and prices. Nothing is typed twice.' },
];

interface DraftLine {
  key: number;
  sku: string;
  description: string;
  quantity: string;
  unitPrice: string;
  discountPct: string;
}

// Example rows only. The page says so next to the form.
const exampleLines: DraftLine[] = [
  { key: 1, sku: 'MUG-12', description: 'Ceramic mug, 12 oz', quantity: '24', unitPrice: '6.50', discountPct: '10' },
  { key: 2, sku: 'CAR-1L', description: 'Glass carafe, 1 L', quantity: '6', unitPrice: '18.00', discountPct: '' },
];

const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const money = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

function QuoteBuilder() {
  const id = useId();
  const [header, setHeader] = useState({ number: 'Q-1001', issueDate: '', validDays: '30', customerRef: '', terms: '', leadTime: '', seller: '', customer: '', taxRate: '', shipping: '', notes: '' });
  const [lines, setLines] = useState<DraftLine[]>(exampleLines);
  const [nextKey, setNextKey] = useState(3);

  const setField = (name: keyof typeof header) => (value: string) => setHeader((current) => ({ ...current, [name]: value }));
  const setLine = (key: number, name: keyof Omit<DraftLine, 'key'>, value: string) => setLines((current) => current.map((line) => (line.key === key ? { ...line, [name]: value } : line)));
  const addLine = () => {
    setLines((current) => [...current, { key: nextKey, sku: '', description: '', quantity: '', unitPrice: '', discountPct: '' }]);
    setNextKey((k) => k + 1);
  };

  const totals = calculateQuote(
    lines.map((line) => ({ quantity: Number(line.quantity), unitPrice: Number(line.unitPrice), discountPct: Number(line.discountPct) })),
    Number(header.taxRate),
    Number(header.shipping),
  );
  const validUntil = quoteValidUntil(header.issueDate, Number(header.validDays));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr] print:block">
      <div className="@container min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8 print:hidden">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Fill in your quote</p>
        <div className="mt-5 grid grid-cols-2 gap-4 @xl:grid-cols-3">
          <ToolTextField id={`${id}-number`} label="Quote number" value={header.number} onChange={setField('number')} />
          <ToolTextField id={`${id}-issued`} label="Issue date" type="date" value={header.issueDate} onChange={setField('issueDate')} />
          <ToolTextField id={`${id}-days`} label="Valid for (days)" type="number" value={header.validDays} onChange={setField('validDays')} />
          <ToolTextField id={`${id}-ref`} label="Customer reference" value={header.customerRef} onChange={setField('customerRef')} />
          <ToolTextField id={`${id}-terms`} label="Payment terms" placeholder="e.g. Net 30" value={header.terms} onChange={setField('terms')} />
          <ToolTextField id={`${id}-lead`} label="Lead time" placeholder="e.g. 2 weeks" value={header.leadTime} onChange={setField('leadTime')} />
        </div>
        <div className="mt-4 grid gap-4 @lg:grid-cols-2">
          <ToolTextField id={`${id}-seller`} label="From (your business)" placeholder="Name and address" value={header.seller} onChange={setField('seller')} />
          <ToolTextField id={`${id}-customer`} label="Quote for" placeholder="Customer name and address" value={header.customer} onChange={setField('customer')} />
        </div>

        <div className={`mt-6 ${rowListClass}`}>
          {lines.map((line, index) => (
            <fieldset key={line.key} className={rowClass}>
              <legend className="sr-only">Line {index + 1}</legend>
              <label className="col-span-6 block @md:col-span-2"><span className={rowLabelClass}>SKU</span><input aria-label={`Line ${index + 1} SKU`} value={line.sku} onChange={(e) => setLine(line.key, 'sku', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-7 block @md:col-span-4"><span className={rowLabelClass}>Description</span><input aria-label={`Line ${index + 1} description`} value={line.description} onChange={(e) => setLine(line.key, 'description', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-2 block"><span className={rowLabelClass}>Qty</span><input aria-label={`Line ${index + 1} quantity`} type="number" min={0} inputMode="decimal" value={line.quantity} onChange={(e) => setLine(line.key, 'quantity', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-3 block"><span className={rowLabelClass}>Unit price ($)</span><input aria-label={`Line ${index + 1} unit price`} type="number" min={0} step="0.01" inputMode="decimal" value={line.unitPrice} onChange={(e) => setLine(line.key, 'unitPrice', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-2 block"><span className={rowLabelClass}>Disc. %</span><input aria-label={`Line ${index + 1} discount percent`} type="number" min={0} max={100} inputMode="decimal" value={line.discountPct} onChange={(e) => setLine(line.key, 'discountPct', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <button type="button" onClick={() => setLines((current) => current.filter((l) => l.key !== line.key))} aria-label={`Remove line ${index + 1}`} className={removeButtonClass}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </fieldset>
          ))}
          <button type="button" onClick={addLine} className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/[0.08]">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add line
          </button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <ToolTextField id={`${id}-tax`} label="Tax rate (%)" type="number" placeholder="0" value={header.taxRate} onChange={setField('taxRate')} />
          <ToolTextField id={`${id}-ship`} label="Shipping ($)" type="number" placeholder="0" value={header.shipping} onChange={setField('shipping')} />
        </div>
        <label htmlFor={`${id}-notes`} className="mt-4 block">
          <span className="text-xs font-medium text-white/70">Notes</span>
          <textarea id={`${id}-notes`} rows={2} placeholder="What is included, how to accept, anything excluded" value={header.notes} onChange={(e) => setField('notes')(e.target.value)} className={`mt-1.5 ${textareaClass}`} />
        </label>
        <p className="mt-5 text-xs leading-5 text-amber-100/60">The two lines and the 10% discount are example values. Pick an issue date and the valid-until day fills itself in. Nothing you type leaves your browser.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start print:static">
        <div className="overflow-x-auto rounded-2xl bg-white p-6 text-[13px] leading-5 text-slate-800 shadow-xl sm:p-8 print:rounded-none print:p-0 print:shadow-none" aria-label="Quote preview">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xl font-bold tracking-tight text-slate-900">QUOTE</p>
              <p className="mt-1 whitespace-pre-line text-slate-600">{header.seller || 'Your business'}</p>
            </div>
            <dl className="grid grid-cols-[auto_auto] gap-x-3 text-right text-xs">
              <dt className="font-semibold">Quote no.</dt><dd className="whitespace-nowrap">{header.number || '-'}</dd>
              <dt className="font-semibold">Date</dt><dd>{header.issueDate || '-'}</dd>
              <dt className="font-semibold">Valid until</dt><dd className="font-semibold">{validUntil || '-'}</dd>
              <dt className="font-semibold">Your ref</dt><dd>{header.customerRef || '-'}</dd>
              <dt className="font-semibold">Terms</dt><dd>{header.terms || '-'}</dd>
              <dt className="font-semibold">Lead time</dt><dd>{header.leadTime || '-'}</dd>
            </dl>
          </div>
          <div className="mt-5 text-xs"><p className="font-semibold uppercase tracking-wide text-slate-500">Quote for</p><p className="mt-1 whitespace-pre-line">{header.customer || '-'}</p></div>
          <table className="mt-5 w-full text-left text-xs">
            <thead className="border-b border-slate-300 text-slate-500">
              <tr><th scope="col" className="py-2 pr-2 font-semibold">SKU</th><th scope="col" className="py-2 pr-2 font-semibold">Description</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Qty</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Price</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Disc.</th><th scope="col" className="py-2 text-right font-semibold">Amount</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {lines.map((line, index) => (
                <tr key={line.key}>
                  <td className="whitespace-nowrap py-2 pr-2 font-mono">{line.sku}</td>
                  <td className="py-2 pr-2">{line.description}</td>
                  <td className="py-2 pr-2 text-right">{line.quantity}</td>
                  <td className="py-2 pr-2 text-right">{line.unitPrice === '' ? '' : money(Number(line.unitPrice) || 0)}</td>
                  <td className="py-2 pr-2 text-right">{line.discountPct ? `${line.discountPct}%` : ''}</td>
                  <td className="py-2 text-right font-semibold">{money(totals.lineTotals[index])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="ml-auto mt-4 grid w-60 max-w-full grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-xs">
            {totals.discount > 0 && <><dt>List price</dt><dd className="text-right">{money(totals.listTotal)}</dd><dt>Discounts</dt><dd className="text-right">-{money(totals.discount)}</dd></>}
            <dt>Subtotal</dt><dd className="text-right">{money(totals.subtotal)}</dd>
            <dt>Tax{header.taxRate ? ` (${header.taxRate}%)` : ''}</dt><dd className="text-right">{money(totals.tax)}</dd>
            <dt>Shipping</dt><dd className="text-right">{money(totals.shipping)}</dd>
            <dt className="border-t border-slate-300 pt-1 font-bold text-slate-900">Total</dt><dd className="border-t border-slate-300 pt-1 text-right font-bold text-slate-900">{money(totals.total)}</dd>
          </dl>
          {header.notes && <p className="mt-4 whitespace-pre-line text-xs text-slate-600"><span className="font-semibold">Notes: </span>{header.notes}</p>}
          <p className="mt-6 text-[11px] text-slate-500">Prices are valid until the date above. To accept, sign below or send a purchase order quoting {header.number || 'this quote number'}.</p>
          <div className="mt-6 grid grid-cols-2 gap-6 text-[11px] text-slate-500">
            <p className="border-t border-slate-300 pt-1">Accepted by (name and signature)</p>
            <p className="border-t border-slate-300 pt-1">Date</p>
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row print:hidden">
          <button type="button" onClick={() => window.print()} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold">
            <Printer className="h-4 w-4" aria-hidden="true" /> Print or save as PDF
          </button>
          <a href={QUOTE_TEMPLATE_XLSX} download className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold hover:bg-white/[0.08]">
            <Download className="h-4 w-4" aria-hidden="true" /> Download Excel template
          </a>
        </div>
      </div>
    </div>
  );
}

export function QuoteTemplatePage() {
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
                <FileText className="h-4 w-4" aria-hidden="true" /> Free template, no sign-up
              </div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Free quote template
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">with discounts and an expiry date</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Fill in the customer, the lines and any discounts, and print a price quotation or save it as a PDF. The total, tax, shipping and valid-until date work themselves out. Or download the Excel quote template.
              </p>
              <div className="mt-8 flex justify-center">
                <a href={QUOTE_TEMPLATE_XLSX} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-6 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.14]">
                  <Download className="h-4 w-4" aria-hidden="true" /> Download the Excel template (.xlsx)
                </a>
              </div>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28 print:p-0">
            <div className="mx-auto max-w-[1180px]"><QuoteBuilder /></div>
          </section>

          <ToolNextStep text="Writing quotes by hand? Spark Inventory prices every quote from the customer's price book and turns an accepted quote into a sales order or invoice." />

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">What goes on a quote</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">The quotation format customers can say yes to</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">A good quote answers every question before it is asked, so the reply is a purchase order, not another email. Keep each customer’s prices in a <Link to="/price-list-template/" className={link}>price list</Link> so quotes stay consistent.</p>
              </ScrollReveal>
              <ScrollReveal>
                <ol className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {quoteFields.map((field, index) => (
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Quote vs estimate</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Quote, estimate, proforma invoice or invoice?</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Four documents that look alike and do different jobs. Product sellers mostly need the quote, then the invoice.</p>
              </ScrollReveal>
              <ScrollReveal className="mt-10 overflow-x-auto rounded-3xl border border-white/[0.08] bg-[#090d15]">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="border-b border-white/[0.08] text-xs uppercase tracking-wide text-white/45">
                    <tr><th scope="col" className="p-4 font-semibold">Document</th><th scope="col" className="p-4 font-semibold">What it is</th><th scope="col" className="p-4 font-semibold">Binding?</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {quoteVsOthers.map((row) => <tr key={row.doc}><th scope="row" className="p-4 font-semibold">{row.doc}</th><td className="p-4 text-[#b8bfcc]">{row.what}</td><td className="p-4 text-[#b8bfcc]">{row.binding}</td></tr>)}
                  </tbody>
                </table>
              </ScrollReveal>
              <p className="mt-6 text-sm leading-7 text-[#8b95a8]">Need a deposit or customs paperwork before the order? Use the <Link to="/proforma-invoice-template/" className={link}>proforma invoice template</Link>. Once the customer accepts, confirm it with a <Link to="/sales-order-template/" className={link}>sales order</Link>.</p>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the template</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Quotes that turn into orders</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A spreadsheet quote has to be retyped into an order, a pick list and an invoice. <Link to="/features/sales/" className={link}>Spark Inventory sales</Link> carries the lines through.</p>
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

          <section className="px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.65fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Quote template FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Quote questions</h2>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {quoteFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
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
