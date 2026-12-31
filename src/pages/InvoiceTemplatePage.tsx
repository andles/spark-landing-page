import { useId, useState } from 'react';
import { ArrowRight, BookOpenCheck, CircleCheck, Download, FileText, Lock, Plus, Printer, Receipt, Sparkles, Trash2, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import ToolNextStep from '../agency/ToolNextStep';
import { invoiceBalance, invoiceDueDate, invoiceFaqs, invoiceFields, paymentTerms } from '../content/invoiceTemplate';
import { documentTotals } from '../content/lineMath';
import { fieldClass, rowClass, rowListClass, rowLabelClass, removeButtonClass, selectClass, textareaClass } from '../components/toolForm';
import { ToolTextField } from '../components/ToolTextField';

export const INVOICE_TEMPLATE_XLSX = '/templates/invoice-template.xlsx';

// Every card describes behavior already shipped in the Spark monorepo
// (InvoiceMcpTools: create_invoice bills every shipped unit of a sales order
// not yet invoiced, priced as the order lines; issue_invoice numbers it, bills
// the order and sends it to connected accounting, and an issued invoice can no
// longer be edited; record_invoice_payment records full or partial payments
// taken outside Spark and marks the invoice paid once covered; list_invoices
// shows paid, unpaid and overdue). Keep it that way when editing.
const sparkCards = [
  { Icon: Truck, title: 'Invoice what actually shipped', body: 'Generate the invoice from the sales order. It bills every shipped unit not yet invoiced, at the order’s prices and discounts.' },
  { Icon: BookOpenCheck, title: 'Numbered and sent to your books', body: 'Issuing an invoice numbers it and sends it to your connected accounting, so nobody keys it in twice.' },
  { Icon: Lock, title: 'Locked once issued', body: 'An issued invoice can no longer be edited, so what the customer has always matches your records.' },
  { Icon: Receipt, title: 'Paid, part paid or overdue', body: 'Record payments as they arrive, including part payments. Each invoice shows as paid once covered, or overdue once it passes its due date.' },
];

const invoiceSteps = [
  { title: 'Quote', body: 'The price offered, valid until a date.', href: '/quote-template/' },
  { title: 'Sales order', body: 'What the customer confirmed, and what to ship.', href: '/sales-order-template/' },
  { title: 'Packing slip', body: 'Goes in the box, so the customer can check what arrived.', href: '/packing-slip-template/' },
  { title: 'Credit memo', body: 'Comes after the invoice, to take money off it after a return or error.', href: '/credit-memo-template/' },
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

function InvoiceBuilder() {
  const id = useId();
  const [header, setHeader] = useState({ number: 'INV-1001', issueDate: '', terms: 'Net 30', customerPo: '', seller: '', customer: '', shipTo: '', taxRate: '', shipping: '', paid: '', notes: '' });
  const [lines, setLines] = useState<DraftLine[]>(exampleLines);
  const [nextKey, setNextKey] = useState(3);

  const setField = (name: keyof typeof header) => (value: string) => setHeader((current) => ({ ...current, [name]: value }));
  const setLine = (key: number, name: keyof Omit<DraftLine, 'key'>, value: string) => setLines((current) => current.map((line) => (line.key === key ? { ...line, [name]: value } : line)));
  const addLine = () => {
    setLines((current) => [...current, { key: nextKey, sku: '', description: '', quantity: '', unitPrice: '', discountPct: '' }]);
    setNextKey((k) => k + 1);
  };

  const totals = documentTotals(
    lines.map((line) => ({ quantity: Number(line.quantity), unitPrice: Number(line.unitPrice), discountPct: Number(line.discountPct) })),
    Number(header.taxRate),
    Number(header.shipping),
  );
  const termDays = paymentTerms.find((term) => term.label === header.terms)?.days ?? 0;
  const dueDate = invoiceDueDate(header.issueDate, termDays);
  const balance = invoiceBalance(totals.total, Number(header.paid));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr] print:block">
      <div className="@container min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8 print:hidden">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Fill in your invoice</p>
        <div className="mt-5 grid grid-cols-2 gap-4 @xl:grid-cols-3">
          <ToolTextField id={`${id}-number`} label="Invoice number" value={header.number} onChange={setField('number')} />
          <ToolTextField id={`${id}-issued`} label="Invoice date" type="date" value={header.issueDate} onChange={setField('issueDate')} />
          <label htmlFor={`${id}-terms`} className="col-span-2 block min-w-0 @xl:col-span-1">
            <span className="block truncate text-xs font-medium text-white/70">Payment terms</span>
            <select id={`${id}-terms`} value={header.terms} onChange={(e) => setField('terms')(e.target.value)} className={`mt-1.5 ${selectClass}`}>
              {paymentTerms.map((term) => <option key={term.label}>{term.label}</option>)}
            </select>
          </label>
          <ToolTextField id={`${id}-po`} label="Customer PO no." value={header.customerPo} onChange={setField('customerPo')} />
        </div>
        <div className="mt-4 grid gap-4 @lg:grid-cols-2">
          <ToolTextField id={`${id}-seller`} label="From (your business)" placeholder="Name and address" value={header.seller} onChange={setField('seller')} />
          <ToolTextField id={`${id}-customer`} label="Bill to" placeholder="Customer name and address" value={header.customer} onChange={setField('customer')} />
          <div className="@lg:col-span-2"><ToolTextField id={`${id}-shipto`} label="Ship to" placeholder="If different from bill to" value={header.shipTo} onChange={setField('shipTo')} /></div>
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
        <div className="mt-4 grid grid-cols-2 gap-4 @xl:grid-cols-3">
          <ToolTextField id={`${id}-tax`} label="Tax rate (%)" type="number" placeholder="0" value={header.taxRate} onChange={setField('taxRate')} />
          <ToolTextField id={`${id}-ship`} label="Shipping ($)" type="number" placeholder="0" value={header.shipping} onChange={setField('shipping')} />
          <ToolTextField id={`${id}-paid`} label="Paid or deposit ($)" type="number" placeholder="0" value={header.paid} onChange={setField('paid')} />
        </div>
        <label htmlFor={`${id}-notes`} className="mt-4 block">
          <span className="text-xs font-medium text-white/70">How to pay</span>
          <textarea id={`${id}-notes`} rows={2} placeholder="Bank details, payment link or mailing address" value={header.notes} onChange={(e) => setField('notes')(e.target.value)} className={`mt-1.5 ${textareaClass}`} />
        </label>
        <p className="mt-5 text-xs leading-5 text-amber-100/60">The two lines and the 10% discount are example values. Pick an invoice date and terms and the due date fills itself in. Nothing you type leaves your browser.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start print:static">
        <div className="overflow-x-auto rounded-2xl bg-white p-6 text-[13px] leading-5 text-slate-800 shadow-xl sm:p-8 print:rounded-none print:p-0 print:shadow-none" aria-label="Invoice preview">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xl font-bold tracking-tight text-slate-900">INVOICE</p>
              <p className="mt-1 whitespace-pre-line text-slate-600">{header.seller || 'Your business'}</p>
            </div>
            <dl className="grid grid-cols-[auto_auto] gap-x-3 text-right text-xs">
              <dt className="font-semibold">Invoice no.</dt><dd className="whitespace-nowrap">{header.number || '-'}</dd>
              <dt className="font-semibold">Date</dt><dd>{header.issueDate || '-'}</dd>
              <dt className="font-semibold">Terms</dt><dd>{header.terms}</dd>
              <dt className="font-semibold">Due date</dt><dd className="font-semibold">{dueDate || '-'}</dd>
              <dt className="font-semibold">Your PO</dt><dd>{header.customerPo || '-'}</dd>
            </dl>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 text-xs">
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">Bill to</p><p className="mt-1 whitespace-pre-line">{header.customer || '-'}</p></div>
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">Ship to</p><p className="mt-1 whitespace-pre-line">{header.shipTo || header.customer || '-'}</p></div>
          </div>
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
            <dt className="border-t border-slate-300 pt-1 font-semibold text-slate-900">Total</dt><dd className="border-t border-slate-300 pt-1 text-right font-semibold text-slate-900">{money(totals.total)}</dd>
            {balance.paid > 0 && <><dt>Paid</dt><dd className="text-right">-{money(balance.paid)}</dd></>}
            <dt className="mt-1 rounded-l bg-slate-100 py-1 pl-2 font-bold text-slate-900">Balance due</dt><dd className="mt-1 rounded-r bg-slate-100 py-1 pr-2 text-right font-bold text-slate-900">{money(balance.balanceDue)}</dd>
            {balance.overpaid > 0 && <><dt className="text-amber-700">Overpaid</dt><dd className="text-right text-amber-700">{money(balance.overpaid)}</dd></>}
          </dl>
          {header.notes && <p className="mt-4 whitespace-pre-line text-xs text-slate-600"><span className="font-semibold">How to pay: </span>{header.notes}</p>}
          <p className="mt-6 text-[11px] text-slate-500">Please pay {money(balance.balanceDue)}{dueDate ? ` by ${dueDate}` : ''} and quote invoice {header.number || 'number'} with your payment. Thank you for your business.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row print:hidden">
          <button type="button" onClick={() => window.print()} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold">
            <Printer className="h-4 w-4" aria-hidden="true" /> Print or save as PDF
          </button>
          <a href={INVOICE_TEMPLATE_XLSX} download className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold hover:bg-white/[0.08]">
            <Download className="h-4 w-4" aria-hidden="true" /> Download Excel template
          </a>
        </div>
      </div>
    </div>
  );
}

export function InvoiceTemplatePage() {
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
                Free invoice template
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">with due date and balance due</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Fill in the customer and the lines, and print a professional invoice or save it as a PDF. Discounts, tax, shipping, the due date and the balance after any deposit work themselves out. Or download the free Excel invoice template.
              </p>
              <div className="mt-8 flex justify-center">
                <a href={INVOICE_TEMPLATE_XLSX} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-6 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.14]">
                  <Download className="h-4 w-4" aria-hidden="true" /> Download the Excel template (.xlsx)
                </a>
              </div>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28 print:p-0">
            <div className="mx-auto max-w-[1180px]"><InvoiceBuilder /></div>
          </section>

          <ToolNextStep text="Typing invoices from shipped orders? Spark Inventory invoices each sales order for what shipped and sends it to your accounting." />

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">What goes on an invoice</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Everything an invoice needs to get paid on time</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">An invoice that answers every question gets paid without a phone call. Bill from the <Link to="/sales-order-template/" className={link}>sales order</Link> so the invoice matches what the customer confirmed.</p>
              </ScrollReveal>
              <ScrollReveal>
                <ol className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {invoiceFields.map((field, index) => (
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Where the invoice fits</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">The documents around an invoice</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">The quote, sales order and packing slip come before the invoice, and a credit memo corrects it afterwards. Keep the numbers flowing from one to the next and the invoice is never a surprise.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={60} className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {invoiceSteps.map((step, index) => (
                  <RevealItem key={step.title} index={index}>
                    <Link to={step.href} className="block h-full rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 hover:border-cyan-300/30">
                      <span className="font-mono text-xs text-cyan-300">{String(index + 1).padStart(2, '0')}</span>
                      <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-[#8b95a8]">{step.body}</p>
                    </Link>
                  </RevealItem>
                ))}
              </ScrollReveal>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the template</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Invoices that write themselves</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A spreadsheet invoice is retyped from the order and again into your accounting. <Link to="/features/sales/" className={link}>Spark Inventory sales</Link> carries the lines from order to invoice.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Invoice template FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Invoice questions</h2>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {invoiceFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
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
