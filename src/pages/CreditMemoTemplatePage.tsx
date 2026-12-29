import { useId, useState } from 'react';
import { ArrowRight, CircleCheck, Download, FileMinus, PackageCheck, Plus, Printer, ReceiptText, RefreshCw, Sparkles, Trash2, Undo2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import ToolNextStep from '../agency/ToolNextStep';
import { calculateCreditMemo, creditMemoFaqs, creditMemoJournal, creditMemoReasons, creditVsDebit } from '../content/creditMemo';
import { fieldClass, selectClass, rowClass, rowListClass, rowLabelClass, removeButtonClass, textareaClass } from '../components/toolForm';
import { ToolTextField } from '../components/ToolTextField';

export const CREDIT_MEMO_TEMPLATE_XLSX = '/templates/credit-memo-template.xlsx';

// Every card describes behavior already shipped in the Spark monorepo
// (ReturnMcpTools.CreateCreditNote: one credit note per fully received return
// receipt, priced as the lines were sold with discounts prorated and the sold
// tax rate, synced to connected accounting, no refund paid out;
// ReceiveCustomerReturn: sellable units to stock, damaged to scrap;
// McpWorkflowGuides: credit notes come from returns). Keep it that way when editing.
const sparkCards = [
  { Icon: Undo2, title: 'Credit notes come from returns', body: 'Open a return against the shipped order, receive it, and Spark raises the credit note for what came back.' },
  { Icon: ReceiptText, title: 'Priced exactly as sold', body: 'Each line is credited at the price it sold for, with discounts prorated and the tax rate it was sold at. No retyping, no guessing.' },
  { Icon: PackageCheck, title: 'Stock moves with the credit', body: 'Sellable units go back into stock and damaged units into scrap when the return is received.' },
  { Icon: RefreshCw, title: 'Synced to your accounting', body: 'Credit notes sync to your connected accounting. Spark records the credit; any refund is paid from your books.' },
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
  { key: 1, sku: 'MUG-12', description: 'Ceramic mug, 12 oz (returned)', quantity: '4', unitPrice: '6.50', discountPct: '' },
  { key: 2, sku: 'CAR-1L', description: 'Glass carafe, 1 L (damaged)', quantity: '1', unitPrice: '18.00', discountPct: '10' },
];

const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const money = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

function CreditMemoBuilder() {
  const id = useId();
  const [header, setHeader] = useState({ number: 'CM-1001', date: '', invoiceNumber: '', invoiceDate: '', invoiceTotal: '', seller: '', customer: '', reason: creditMemoReasons[0] as string, taxRate: '', notes: '' });
  const [lines, setLines] = useState<DraftLine[]>(exampleLines);
  const [nextKey, setNextKey] = useState(3);

  const setField = (name: keyof typeof header) => (value: string) => setHeader((current) => ({ ...current, [name]: value }));
  const setLine = (key: number, name: keyof Omit<DraftLine, 'key'>, value: string) => setLines((current) => current.map((line) => (line.key === key ? { ...line, [name]: value } : line)));
  const addLine = () => {
    setLines((current) => [...current, { key: nextKey, sku: '', description: '', quantity: '', unitPrice: '', discountPct: '' }]);
    setNextKey((k) => k + 1);
  };

  const totals = calculateCreditMemo(
    lines.map((line) => ({ quantity: Number(line.quantity), unitPrice: Number(line.unitPrice), discountPct: Number(line.discountPct) })),
    Number(header.taxRate),
    header.invoiceTotal === '' ? undefined : Number(header.invoiceTotal),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr] print:block">
      <div className="@container min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8 print:hidden">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Fill in your credit memo</p>
        <div className="mt-5 grid grid-cols-2 gap-4 @xl:grid-cols-3">
          <ToolTextField id={`${id}-number`} label="Credit memo number" value={header.number} onChange={setField('number')} />
          <ToolTextField id={`${id}-date`} label="Date" type="date" value={header.date} onChange={setField('date')} />
          <ToolTextField id={`${id}-invoice`} label="Original invoice no." placeholder="e.g. INV-2045" value={header.invoiceNumber} onChange={setField('invoiceNumber')} />
          <ToolTextField id={`${id}-invoicedate`} label="Invoice date" type="date" value={header.invoiceDate} onChange={setField('invoiceDate')} />
          <ToolTextField id={`${id}-invoicetotal`} label="Invoice total ($)" type="number" placeholder="Optional" value={header.invoiceTotal} onChange={setField('invoiceTotal')} />
          <ToolTextField id={`${id}-tax`} label="Invoice tax rate (%)" type="number" placeholder="0" value={header.taxRate} onChange={setField('taxRate')} />
          <label htmlFor={`${id}-reason`} className="col-span-2 block min-w-0 @xl:col-span-3">
            <span className="block truncate text-xs font-medium text-white/70">Reason</span>
            <select id={`${id}-reason`} value={header.reason} onChange={(e) => setField('reason')(e.target.value)} className={`mt-1.5 ${selectClass}`}>
              {creditMemoReasons.map((reason) => <option key={reason}>{reason}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-4 grid gap-4 @lg:grid-cols-2">
          <ToolTextField id={`${id}-seller`} label="From (your business)" placeholder="Name and address" value={header.seller} onChange={setField('seller')} />
          <ToolTextField id={`${id}-customer`} label="Customer" placeholder="Name and address" value={header.customer} onChange={setField('customer')} />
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
        <label htmlFor={`${id}-notes`} className="mt-4 block">
          <span className="text-xs font-medium text-white/70">Notes</span>
          <textarea id={`${id}-notes`} rows={2} placeholder="RMA number, how the credit will be applied or refunded" value={header.notes} onChange={(e) => setField('notes')(e.target.value)} className={`mt-1.5 ${textareaClass}`} />
        </label>
        <p className="mt-5 text-xs leading-5 text-amber-100/60">The two lines are example values. Credit each line at the price and discount it was invoiced at. Nothing you type leaves your browser.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start print:static">
        <div className="overflow-x-auto rounded-2xl bg-white p-6 text-[13px] leading-5 text-slate-800 shadow-xl sm:p-8 print:rounded-none print:p-0 print:shadow-none" aria-label="Credit memo preview">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xl font-bold tracking-tight text-slate-900">CREDIT MEMO</p>
              <p className="mt-1 whitespace-pre-line text-slate-600">{header.seller || 'Your business'}</p>
            </div>
            <dl className="grid grid-cols-[auto_auto] gap-x-3 text-right text-xs">
              <dt className="font-semibold">Number</dt><dd>{header.number || '-'}</dd>
              <dt className="font-semibold">Date</dt><dd>{header.date || '-'}</dd>
              <dt className="font-semibold">Invoice</dt><dd>{header.invoiceNumber || '-'}</dd>
              <dt className="font-semibold">Invoice date</dt><dd>{header.invoiceDate || '-'}</dd>
              <dt className="font-semibold">Reason</dt><dd>{header.reason}</dd>
            </dl>
          </div>
          <div className="mt-5 text-xs"><p className="font-semibold uppercase tracking-wide text-slate-500">Credit to</p><p className="mt-1 whitespace-pre-line">{header.customer || '-'}</p></div>
          <table className="mt-5 w-full text-left text-xs">
            <thead className="border-b border-slate-300 text-slate-500">
              <tr><th scope="col" className="py-2 pr-2 font-semibold">SKU</th><th scope="col" className="py-2 pr-2 font-semibold">Description</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Qty</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Price</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Disc.</th><th scope="col" className="py-2 text-right font-semibold">Credit</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {lines.map((line, index) => (
                <tr key={line.key}>
                  <td className="whitespace-nowrap py-2 pr-2 font-mono">{line.sku}</td>
                  <td className="py-2 pr-2">{line.description}</td>
                  <td className="py-2 pr-2 text-right">{line.quantity}</td>
                  <td className="py-2 pr-2 text-right">{line.unitPrice === '' ? '' : money(Number(line.unitPrice) || 0)}</td>
                  <td className="py-2 pr-2 text-right">{line.discountPct ? `${line.discountPct}%` : ''}</td>
                  <td className="py-2 text-right font-semibold">{money(totals.lineCredits[index])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="ml-auto mt-4 grid w-60 max-w-full grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-xs">
            <dt>Subtotal</dt><dd className="text-right">{money(totals.subtotal)}</dd>
            <dt>Tax{header.taxRate ? ` (${header.taxRate}%)` : ''}</dt><dd className="text-right">{money(totals.tax)}</dd>
            <dt className="border-t border-slate-300 pt-1 font-bold text-slate-900">Total credit</dt><dd className="border-t border-slate-300 pt-1 text-right font-bold text-slate-900">{money(totals.totalCredit)}</dd>
            {totals.balanceAfter !== null && <><dt>Invoice total</dt><dd className="text-right">{money(Number(header.invoiceTotal))}</dd><dt className="font-semibold">Balance after credit</dt><dd className="text-right font-semibold">{money(totals.balanceAfter)}</dd></>}
            {totals.excessCredit > 0 && <><dt>Credit beyond invoice</dt><dd className="text-right">{money(totals.excessCredit)}</dd></>}
          </dl>
          {header.notes && <p className="mt-4 whitespace-pre-line text-xs text-slate-600"><span className="font-semibold">Notes: </span>{header.notes}</p>}
          <p className="mt-6 text-[11px] text-slate-500">This credit memo reduces the amount due on the invoice above. It is not a payment. Any credit beyond the invoice stays on account or is refunded.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row print:hidden">
          <button type="button" onClick={() => window.print()} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold">
            <Printer className="h-4 w-4" aria-hidden="true" /> Print or save as PDF
          </button>
          <a href={CREDIT_MEMO_TEMPLATE_XLSX} download className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold hover:bg-white/[0.08]">
            <Download className="h-4 w-4" aria-hidden="true" /> Download Excel template
          </a>
        </div>
      </div>
    </div>
  );
}

export function CreditMemoTemplatePage() {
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
                <FileMinus className="h-4 w-4" aria-hidden="true" /> Free template, no sign-up
              </div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Free credit memo template
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">and what a credit memo is</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Fill in the original invoice, the lines you are crediting and why, and print a credit memo or save it as a PDF. Discounts, tax and the balance left on the invoice work themselves out. Or download the Excel credit memo template.
              </p>
              <div className="mt-8 flex justify-center">
                <a href={CREDIT_MEMO_TEMPLATE_XLSX} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-6 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.14]">
                  <Download className="h-4 w-4" aria-hidden="true" /> Download the Excel template (.xlsx)
                </a>
              </div>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28 print:p-0">
            <div className="mx-auto max-w-[1180px]"><CreditMemoBuilder /></div>
          </section>

          <ToolNextStep text="Issuing credits by hand after every return? Spark Inventory raises the credit note from the received return, priced as the lines were sold, and syncs it to your accounting." />

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">What is a credit memo</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">A credit memo lowers what a customer owes</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">A credit memo, or credit note, is the seller’s document that reduces an invoice after it was issued. You never edit or delete the original invoice; the memo sits beside it, says why and by how much, and leaves a clean record for both sides.</p>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">Most credit memos follow a return. Approve it with an <Link to="/rma-form/" className={link}>RMA form</Link>, receive the goods, then credit what actually came back.</p>
              </ScrollReveal>
              <ScrollReveal>
                <p className="text-sm font-semibold">The seller’s entry for returned goods</p>
                <div className="mt-4 overflow-x-auto rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  <table className="w-full min-w-[420px] text-left text-sm">
                    <thead className="border-b border-white/[0.08] text-xs uppercase tracking-wide text-white/45">
                      <tr><th scope="col" className="p-4 font-semibold">Account</th><th scope="col" className="p-4 font-semibold">Debit</th><th scope="col" className="p-4 font-semibold">Credit</th></tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {creditMemoJournal.map((row) => <tr key={row.account}><th scope="row" className="p-4 font-semibold">{row.account}</th><td className="p-4 text-[#b8bfcc]">{row.debit}</td><td className="p-4 text-[#b8bfcc]">{row.credit}</td></tr>)}
                    </tbody>
                  </table>
                </div>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">If the returned units go back on the shelf, also debit inventory and credit cost of goods sold for what they cost you.</p>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Credit memo vs debit memo</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Credit memo vs debit memo vs refund</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">A credit memo lowers an invoice, a debit memo raises one, and a refund is the money that follows a credit when the invoice was already paid.</p>
              </ScrollReveal>
              <ScrollReveal className="mt-10 overflow-x-auto rounded-3xl border border-white/[0.08] bg-[#090d15]">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="border-b border-white/[0.08] text-xs uppercase tracking-wide text-white/45">
                    <tr><th scope="col" className="p-4 font-semibold"><span className="sr-only">Aspect</span></th><th scope="col" className="p-4 font-semibold text-cyan-300">Credit memo</th><th scope="col" className="p-4 font-semibold text-violet-300">Debit memo</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {creditVsDebit.map((row) => <tr key={row.aspect}><th scope="row" className="p-4 font-semibold">{row.aspect}</th><td className="p-4 text-[#b8bfcc]">{row.credit}</td><td className="p-4 text-[#b8bfcc]">{row.debit}</td></tr>)}
                  </tbody>
                </table>
              </ScrollReveal>
              <p className="mt-6 text-sm leading-7 text-[#8b95a8]">Price errors start upstream. Keep each customer’s prices in a <Link to="/price-list-template/" className={link}>price list</Link> and confirm them on the <Link to="/sales-order-template/" className={link}>sales order</Link>, and fewer invoices need a credit.</p>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the template</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Credits that match the sale and the shelf</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A typed credit memo can get the price, the discount or the stock wrong. <Link to="/features/sales/" className={link}>Spark Inventory sales</Link> builds the credit from the order and the return.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Credit memo FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Credit memo questions</h2>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {creditMemoFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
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
