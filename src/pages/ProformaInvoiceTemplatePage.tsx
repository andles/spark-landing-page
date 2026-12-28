import { useId, useState } from 'react';
import { ArrowRight, CircleCheck, Download, FileSignature, Plus, Printer, ReceiptText, RefreshCw, Sparkles, Tags, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import ToolNextStep from '../agency/ToolNextStep';
import { calculateSalesOrder } from '../content/salesOrder';
import { depositSplit, proformaInvoiceFaqs, proformaInvoiceFields, proformaVsCommercial } from '../content/proformaInvoice';
import { fieldClass, rowClass, removeButtonClass, textareaClass } from '../components/toolForm';
import { ToolTextField } from '../components/ToolTextField';

export const PROFORMA_INVOICE_TEMPLATE_XLSX = '/templates/proforma-invoice-template.xlsx';

// Every card describes behavior already shipped in the Spark monorepo
// (QuoteMcpTools.CreateQuote: priced from the customer's price book, valid-until
// date; ConvertQuote into a sales order or invoice; invoice payments; QuickBooks
// Online invoice posting); keep it that way when editing.
const sparkCards = [
  { Icon: Tags, title: 'Quotes priced for each customer', body: 'Create a quote and the lines are priced from that customer’s price list, with a valid-until date on it.' },
  { Icon: FileSignature, title: 'Accepted means converted', body: 'When the customer says yes, turn the quote into a sales order or an invoice with the same lines and prices.' },
  { Icon: ReceiptText, title: 'Deposits on the real invoice', body: 'Record payments against the invoice, so the deposit and the balance stay linked to the order.' },
  { Icon: RefreshCw, title: 'QuickBooks without retyping', body: 'With QuickBooks Online connected, invoices sync across, so your books match what you sold.' },
];

interface DraftLine {
  key: number;
  sku: string;
  description: string;
  quantity: string;
  unitPrice: string;
}

// Example rows only. The page says so next to the form.
const exampleLines: DraftLine[] = [
  { key: 1, sku: 'MUG-12', description: 'Ceramic mug, 12 oz', quantity: '24', unitPrice: '6.50' },
  { key: 2, sku: 'CAR-1L', description: 'Glass carafe, 1 L', quantity: '6', unitPrice: '18.00' },
];

const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const money = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });


function ProformaInvoiceBuilder() {
  const id = useId();
  const [header, setHeader] = useState({ number: 'PF-1001', issueDate: '', validUntil: '', customerRef: '', terms: '', delivery: '', seller: '', buyer: '', shipTo: '', taxRate: '', shipping: '', depositPct: '30', notes: '' });
  const [lines, setLines] = useState<DraftLine[]>(exampleLines);
  const [nextKey, setNextKey] = useState(3);

  const setField = (name: keyof typeof header) => (value: string) => setHeader((current) => ({ ...current, [name]: value }));
  const setLine = (key: number, name: keyof Omit<DraftLine, 'key'>, value: string) => setLines((current) => current.map((line) => (line.key === key ? { ...line, [name]: value } : line)));
  const addLine = () => {
    setLines((current) => [...current, { key: nextKey, sku: '', description: '', quantity: '', unitPrice: '' }]);
    setNextKey((k) => k + 1);
  };
  const removeLine = (key: number) => setLines((current) => current.filter((line) => line.key !== key));

  const totals = calculateSalesOrder(
    lines.map((line) => ({ sku: line.sku, description: line.description, quantity: Number(line.quantity), unitPrice: Number(line.unitPrice) })),
    Number(header.taxRate),
    Number(header.shipping),
  );

  const split = depositSplit(totals.total, Number(header.depositPct));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr] print:block">
      <div className="@container min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8 print:hidden">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Fill in your proforma invoice</p>
        <div className="mt-5 grid grid-cols-2 gap-4 @xl:grid-cols-3">
          <ToolTextField id={`${id}-number`} label="Proforma number" value={header.number} onChange={setField('number')} />
          <ToolTextField id={`${id}-issued`} label="Issue date" type="date" value={header.issueDate} onChange={setField('issueDate')} />
          <ToolTextField id={`${id}-valid`} label="Valid until" type="date" value={header.validUntil} onChange={setField('validUntil')} />
          <ToolTextField id={`${id}-ref`} label="Customer reference" value={header.customerRef} onChange={setField('customerRef')} />
          <ToolTextField id={`${id}-terms`} label="Payment terms" placeholder="e.g. Prepaid" value={header.terms} onChange={setField('terms')} />
          <ToolTextField id={`${id}-delivery`} label="Delivery terms" placeholder="e.g. EXW or FOB" value={header.delivery} onChange={setField('delivery')} />
        </div>
        <div className="mt-4 grid gap-4 @3xl:grid-cols-3">
          <ToolTextField id={`${id}-seller`} label="Seller (your business)" placeholder="Name and address" value={header.seller} onChange={setField('seller')} />
          <ToolTextField id={`${id}-buyer`} label="Buyer" placeholder="Customer name and address" value={header.buyer} onChange={setField('buyer')} />
          <ToolTextField id={`${id}-shipto`} label="Ship to (optional)" placeholder="If different" value={header.shipTo} onChange={setField('shipTo')} />
        </div>

        <div className="@container mt-6 space-y-3">
          {lines.map((line, index) => (
            <fieldset key={line.key} className={rowClass}>
              <legend className="sr-only">Line {index + 1}</legend>
              <input aria-label={`Line ${index + 1} SKU`} placeholder="SKU" value={line.sku} onChange={(e) => setLine(line.key, 'sku', e.target.value)} className={`col-span-6 @md:col-span-2 ${fieldClass}`} />
              <input aria-label={`Line ${index + 1} description`} placeholder="Description" value={line.description} onChange={(e) => setLine(line.key, 'description', e.target.value)} className={`col-span-7 @md:col-span-4 ${fieldClass}`} />
              <input aria-label={`Line ${index + 1} quantity`} placeholder="Qty" type="number" min={0} inputMode="decimal" value={line.quantity} onChange={(e) => setLine(line.key, 'quantity', e.target.value)} className={`col-span-3 ${fieldClass}`} />
              <input aria-label={`Line ${index + 1} unit price`} placeholder="Unit price" type="number" min={0} step="0.01" inputMode="decimal" value={line.unitPrice} onChange={(e) => setLine(line.key, 'unitPrice', e.target.value)} className={`col-span-4 ${fieldClass}`} />
              <button type="button" onClick={() => removeLine(line.key)} aria-label={`Remove line ${index + 1}`} className={removeButtonClass}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </fieldset>
          ))}
          <button type="button" onClick={addLine} className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/[0.08]">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add line
          </button>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4">
          <ToolTextField id={`${id}-tax`} label="Tax rate (%)" type="number" placeholder="0" value={header.taxRate} onChange={setField('taxRate')} />
          <ToolTextField id={`${id}-ship`} label="Shipping ($)" type="number" placeholder="0" value={header.shipping} onChange={setField('shipping')} />
          <ToolTextField id={`${id}-deposit`} label="Deposit (%)" type="number" placeholder="0" value={header.depositPct} onChange={setField('depositPct')} />
        </div>
        <label htmlFor={`${id}-notes`} className="mt-4 block">
          <span className="text-xs font-medium text-white/70">Notes</span>
          <textarea id={`${id}-notes`} rows={2} placeholder="Bank details, country of origin, weights or lead time" value={header.notes} onChange={(e) => setField('notes')(e.target.value)} className={`mt-1.5 ${textareaClass}`} />
        </label>
        <p className="mt-5 text-xs leading-5 text-amber-100/60">The two lines are example values. Nothing you type leaves your browser.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start print:static">
        <div className="overflow-x-auto rounded-2xl bg-white p-6 text-[13px] leading-5 text-slate-800 shadow-xl sm:p-8 print:rounded-none print:p-0 print:shadow-none" aria-label="Proforma invoice preview">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xl font-bold tracking-tight text-slate-900">PROFORMA INVOICE</p>
              <p className="mt-1 whitespace-pre-line text-slate-600">{header.seller || 'Your business'}</p>
            </div>
            <dl className="grid grid-cols-[auto_auto] gap-x-3 text-right text-xs">
              <dt className="font-semibold">Number</dt><dd>{header.number || '-'}</dd>
              <dt className="font-semibold">Date</dt><dd>{header.issueDate || '-'}</dd>
              <dt className="font-semibold">Valid until</dt><dd>{header.validUntil || '-'}</dd>
              <dt className="font-semibold">Your ref</dt><dd>{header.customerRef || '-'}</dd>
              <dt className="font-semibold">Terms</dt><dd>{header.terms || '-'}</dd>
              <dt className="font-semibold">Delivery</dt><dd>{header.delivery || '-'}</dd>
            </dl>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 text-xs">
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">Buyer</p><p className="mt-1 whitespace-pre-line">{header.buyer || '-'}</p></div>
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">Ship to</p><p className="mt-1 whitespace-pre-line">{header.shipTo || 'Same as buyer'}</p></div>
          </div>
          <table className="mt-5 w-full text-left text-xs">
            <thead className="border-b border-slate-300 text-slate-500">
              <tr><th scope="col" className="py-2 pr-2 font-semibold">SKU</th><th scope="col" className="py-2 pr-2 font-semibold">Description</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Qty</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Unit price</th><th scope="col" className="py-2 text-right font-semibold">Amount</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {lines.map((line, index) => (
                <tr key={line.key}>
                  <td className="py-2 pr-2 font-mono">{line.sku}</td>
                  <td className="py-2 pr-2">{line.description}</td>
                  <td className="py-2 pr-2 text-right">{line.quantity}</td>
                  <td className="py-2 pr-2 text-right">{line.unitPrice === '' ? '' : money(Number(line.unitPrice) || 0)}</td>
                  <td className="py-2 text-right font-semibold">{money(totals.lineTotals[index])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="ml-auto mt-4 grid w-56 max-w-full grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-xs">
            <dt>Subtotal</dt><dd className="text-right">{money(totals.subtotal)}</dd>
            <dt>Tax{header.taxRate ? ` (${header.taxRate}%)` : ''}</dt><dd className="text-right">{money(totals.tax)}</dd>
            <dt>Shipping</dt><dd className="text-right">{money(totals.shipping)}</dd>
            <dt className="border-t border-slate-300 pt-1 font-bold text-slate-900">Total</dt><dd className="border-t border-slate-300 pt-1 text-right font-bold text-slate-900">{money(totals.total)}</dd>
            {split.deposit > 0 && <><dt>Deposit due ({header.depositPct}%)</dt><dd className="text-right">{money(split.deposit)}</dd><dt>Balance</dt><dd className="text-right">{money(split.balance)}</dd></>}
          </dl>
          {header.notes && <p className="mt-4 whitespace-pre-line text-xs text-slate-600"><span className="font-semibold">Notes: </span>{header.notes}</p>}
          <p className="mt-6 text-[11px] text-slate-500">This is a proforma invoice, not a demand for payment. Prices are valid until the date above. A final invoice will be issued when the goods ship.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row print:hidden">
          <button type="button" onClick={() => window.print()} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold">
            <Printer className="h-4 w-4" aria-hidden="true" /> Print or save as PDF
          </button>
          <a href={PROFORMA_INVOICE_TEMPLATE_XLSX} download className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold hover:bg-white/[0.08]">
            <Download className="h-4 w-4" aria-hidden="true" /> Download Excel template
          </a>
        </div>
      </div>
    </div>
  );
}

export function ProformaInvoiceTemplatePage() {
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
                <FileSignature className="h-4 w-4" aria-hidden="true" /> Free template, no sign-up
              </div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Free proforma invoice template
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">with deposit and balance</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Fill in the buyer, the lines, your terms and a deposit, and print it or save it as a PDF. Totals, tax, shipping and the balance work themselves out. Or download the Excel proforma invoice template.
              </p>
              <div className="mt-8 flex justify-center">
                <a href={PROFORMA_INVOICE_TEMPLATE_XLSX} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-6 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.14]">
                  <Download className="h-4 w-4" aria-hidden="true" /> Download the Excel template (.xlsx)
                </a>
              </div>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28 print:p-0">
            <div className="mx-auto max-w-[1180px]"><ProformaInvoiceBuilder /></div>
          </section>

          <ToolNextStep text="Sending quotes by hand? Spark Inventory prices each quote from the customer's price list and turns it into a sales order or invoice when they accept." />

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Proforma vs commercial invoice</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">What is the difference between a proforma invoice and a commercial invoice?</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">A proforma invoice says what the buyer will pay if they go ahead. A commercial invoice bills for what was sold and shipped. Many export and custom orders have both: the proforma to agree and take a deposit, the invoice when the goods leave.</p>
              </ScrollReveal>
              <ScrollReveal className="mt-10 overflow-x-auto rounded-3xl border border-white/[0.08] bg-[#090d15]">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="border-b border-white/[0.08] text-xs uppercase tracking-wide text-white/45">
                    <tr><th scope="col" className="p-4 font-semibold"><span className="sr-only">Aspect</span></th><th scope="col" className="p-4 font-semibold text-cyan-300">Proforma invoice</th><th scope="col" className="p-4 font-semibold text-violet-300">Commercial invoice</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {proformaVsCommercial.map((row) => (
                      <tr key={row.aspect}><th scope="row" className="p-4 font-semibold">{row.aspect}</th><td className="p-4 text-[#b8bfcc]">{row.proforma}</td><td className="p-4 text-[#b8bfcc]">{row.commercial}</td></tr>
                    ))}
                  </tbody>
                </table>
              </ScrollReveal>
              <p className="mt-6 text-sm leading-7 text-[#8b95a8]">Once the buyer accepts, confirm the order with a <Link to="/sales-order-template/" className={link}>sales order</Link>. Set prices for each customer with the <Link to="/price-list-template/" className={link}>price list template</Link>.</p>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">What goes on a proforma invoice</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">The fields a proforma invoice needs</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">A complete proforma lets the buyer approve, pay a deposit or open a letter of credit without coming back with questions. When the goods ship, put a <Link to="/packing-slip-template/" className={link}>packing slip</Link> in the box.</p>
              </ScrollReveal>
              <ScrollReveal>
                <ol className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {proformaInvoiceFields.map((field, index) => (
                    <li key={field.name} className="flex gap-4 p-5">
                      <span className="font-mono text-xs text-cyan-300">{String(index + 1).padStart(2, '0')}</span>
                      <div><p className="text-sm font-semibold">{field.name}</p><p className="mt-1 text-sm leading-6 text-[#8b95a8]">{field.why}</p></div>
                    </li>
                  ))}
                </ol>
              </ScrollReveal>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the template</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">From quote to invoice without retyping</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A template works for a handful of deals. After that, the same lines get typed into a proforma, an order, a packing slip and an invoice. <Link to="/features/sales/" className={link}>Spark Inventory sales</Link> carries them through.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Proforma invoice FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Proforma invoice questions</h2>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {proformaInvoiceFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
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
