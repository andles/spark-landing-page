import { useId, useState } from 'react';
import { ArrowRight, CircleCheck, ClipboardCheck, Download, PackageCheck, PackageOpen, Plus, Printer, ReceiptText, Sparkles, Trash2, Undo2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import ToolNextStep from '../agency/ToolNextStep';
import { returnReasons, rmaFormFaqs, rmaSteps, summarizeRma, type ReturnReasonId } from '../content/rmaForm';
import { fieldClass, selectClass, rowLabelClass, rowListClass, rowWideClass, removeButtonWideClass, textareaClass } from '../components/toolForm';
import { ToolTextField } from '../components/ToolTextField';

export const RMA_FORM_XLSX = '/templates/rma-form-template.xlsx';

// Every card describes behavior already shipped in the Spark monorepo
// (ReturnMcpTools: CreateCustomerReturn against a shipped sales order, capped at
// shipped minus already returned, settlement refund / replacement / store credit,
// issued returns wait for approval; ReceiveCustomerReturn puts sellable units into
// stock and damaged units into scrap; CreateCreditNote priced as sold and synced
// to accounting; McpWorkflowGuides.Returns: returns net out of demand). Keep it
// that way when editing.
const sparkCards = [
  { Icon: Undo2, title: 'Returns start from the order', body: 'Open a return against a shipped sales order. Spark stops it at what actually shipped, less anything already on a return.' },
  { Icon: ClipboardCheck, title: 'Approve before anything moves', body: 'An issued return waits for approval, then it can be received. Choose refund, replacement or store credit on the return.' },
  { Icon: PackageCheck, title: 'Sellable to stock, damaged to scrap', body: 'Receiving puts good units back into stock and damaged units into the scrap location, so on-hand stays right.' },
  { Icon: ReceiptText, title: 'Credit notes priced as sold', body: 'The credit note uses the price, discount and tax each line sold at, and syncs to your connected accounting. Returns also net out of demand.' },
];

interface DraftLine {
  key: number;
  sku: string;
  description: string;
  quantity: string;
  unitPrice: string;
  reason: ReturnReasonId;
}

// Example rows only. The page says so next to the form.
const exampleLines: DraftLine[] = [
  { key: 1, sku: 'MUG-12', description: 'Ceramic mug, 12 oz', quantity: '2', unitPrice: '6.50', reason: 'damaged' },
  { key: 2, sku: 'CAR-1L', description: 'Glass carafe, 1 L', quantity: '1', unitPrice: '18.00', reason: 'no-longer-needed' },
];

const resolutions = ['Refund', 'Replacement', 'Store credit', 'Repair'] as const;
const reasonLabel = new Map(returnReasons.map((reason) => [reason.id, reason.label]));
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const money = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

function RmaFormBuilder() {
  const id = useId();
  const [header, setHeader] = useState({ number: 'RMA-1001', requestDate: '', orderNumber: '', orderDate: '', customer: '', contact: '', returnTo: '', resolution: 'Refund', feePct: '15', notes: '' });
  const [lines, setLines] = useState<DraftLine[]>(exampleLines);
  const [nextKey, setNextKey] = useState(3);

  const setField = (name: keyof typeof header) => (value: string) => setHeader((current) => ({ ...current, [name]: value }));
  const setLine = <K extends keyof Omit<DraftLine, 'key'>>(key: number, name: K, value: DraftLine[K]) => setLines((current) => current.map((line) => (line.key === key ? { ...line, [name]: value } : line)));
  const addLine = () => {
    setLines((current) => [...current, { key: nextKey, sku: '', description: '', quantity: '', unitPrice: '', reason: 'damaged' }]);
    setNextKey((k) => k + 1);
  };

  const summary = summarizeRma(lines.map((line) => ({ quantity: Number(line.quantity), unitPrice: Number(line.unitPrice), reason: line.reason })), Number(header.feePct));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr] print:block">
      <div className="@container min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8 print:hidden">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Fill in the RMA form</p>
        <div className="mt-5 grid grid-cols-2 gap-4 @xl:grid-cols-3">
          <ToolTextField id={`${id}-number`} label="RMA number" value={header.number} onChange={setField('number')} />
          <ToolTextField id={`${id}-date`} label="Request date" type="date" value={header.requestDate} onChange={setField('requestDate')} />
          <ToolTextField id={`${id}-order`} label="Original order no." placeholder="e.g. SO-2045" value={header.orderNumber} onChange={setField('orderNumber')} />
          <ToolTextField id={`${id}-orderdate`} label="Order date" type="date" value={header.orderDate} onChange={setField('orderDate')} />
          <label htmlFor={`${id}-resolution`} className="block min-w-0">
            <span className="block truncate text-xs font-medium text-white/70">Resolution</span>
            <select id={`${id}-resolution`} value={header.resolution} onChange={(e) => setField('resolution')(e.target.value)} className={`mt-1.5 ${selectClass}`}>
              {resolutions.map((resolution) => <option key={resolution}>{resolution}</option>)}
            </select>
          </label>
          <ToolTextField id={`${id}-fee`} label="Restocking fee (%)" type="number" placeholder="0" value={header.feePct} onChange={setField('feePct')} />
        </div>
        <div className="mt-4 grid gap-4 @3xl:grid-cols-3">
          <ToolTextField id={`${id}-customer`} label="Customer" placeholder="Name and address" value={header.customer} onChange={setField('customer')} />
          <ToolTextField id={`${id}-contact`} label="Contact" placeholder="Email or phone" value={header.contact} onChange={setField('contact')} />
          <ToolTextField id={`${id}-returnto`} label="Ship the return to" placeholder="Your returns address" value={header.returnTo} onChange={setField('returnTo')} />
        </div>

        <div className={`mt-6 ${rowListClass}`}>
          {lines.map((line, index) => (
            <fieldset key={line.key} className={rowWideClass}>
              <legend className="sr-only">Line {index + 1}</legend>
              <label className="col-span-6 block @lg:col-span-4"><span className={rowLabelClass}>SKU</span><input aria-label={`Line ${index + 1} SKU`} value={line.sku} onChange={(e) => setLine(line.key, 'sku', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-7 block @lg:col-span-8"><span className={rowLabelClass}>Description</span><input aria-label={`Line ${index + 1} description`} value={line.description} onChange={(e) => setLine(line.key, 'description', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-3 block @lg:col-span-3"><span className={rowLabelClass}>Qty</span><input aria-label={`Line ${index + 1} quantity`} type="number" min={0} inputMode="decimal" value={line.quantity} onChange={(e) => setLine(line.key, 'quantity', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-4 block @lg:col-span-3"><span className={rowLabelClass}>Unit price ($)</span><input aria-label={`Line ${index + 1} unit price`} type="number" min={0} step="0.01" inputMode="decimal" value={line.unitPrice} onChange={(e) => setLine(line.key, 'unitPrice', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-7 block @lg:col-span-7"><span className={rowLabelClass}>Reason</span><select aria-label={`Line ${index + 1} reason`} value={line.reason} onChange={(e) => setLine(line.key, 'reason', e.target.value as ReturnReasonId)} className={`mt-1 ${selectClass}`}>{returnReasons.map((reason) => <option key={reason.id} value={reason.id}>{reason.label}</option>)}</select></label>
              <button type="button" onClick={() => setLines((current) => current.filter((l) => l.key !== line.key))} aria-label={`Remove line ${index + 1}`} className={removeButtonWideClass}>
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
          <textarea id={`${id}-notes`} rows={2} placeholder="Return window, packing instructions or photos asked for" value={header.notes} onChange={(e) => setField('notes')(e.target.value)} className={`mt-1.5 ${textareaClass}`} />
        </label>
        <p className="mt-5 text-xs leading-5 text-amber-100/60">The two lines and the 15% fee are example values. The fee only applies to lines returned for the buyer’s own reasons. Nothing you type leaves your browser.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start print:static">
        <div className="overflow-x-auto rounded-2xl bg-white p-6 text-[13px] leading-5 text-slate-800 shadow-xl sm:p-8 print:rounded-none print:p-0 print:shadow-none" aria-label="RMA form preview">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xl font-bold tracking-tight text-slate-900">RETURN AUTHORIZATION</p>
              <p className="mt-1 text-xs text-slate-500">Return merchandise authorization (RMA)</p>
            </div>
            <dl className="grid grid-cols-[auto_auto] gap-x-3 text-right text-xs">
              <dt className="font-semibold">RMA no.</dt><dd className="whitespace-nowrap font-mono font-bold">{header.number || '-'}</dd>
              <dt className="font-semibold">Date</dt><dd>{header.requestDate || '-'}</dd>
              <dt className="font-semibold">Order no.</dt><dd>{header.orderNumber || '-'}</dd>
              <dt className="font-semibold">Order date</dt><dd>{header.orderDate || '-'}</dd>
              <dt className="font-semibold">Resolution</dt><dd>{header.resolution}</dd>
            </dl>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 text-xs">
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">Customer</p><p className="mt-1 whitespace-pre-line">{header.customer || '-'}</p>{header.contact && <p className="mt-1 text-slate-600">{header.contact}</p>}</div>
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">Ship the return to</p><p className="mt-1 whitespace-pre-line">{header.returnTo || '-'}</p></div>
          </div>
          <table className="mt-5 w-full text-left text-xs">
            <thead className="border-b border-slate-300 text-slate-500">
              <tr><th scope="col" className="py-2 pr-2 font-semibold">SKU</th><th scope="col" className="py-2 pr-2 font-semibold">Description</th><th scope="col" className="py-2 pr-2 font-semibold">Reason</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Qty</th><th scope="col" className="py-2 text-right font-semibold">Value</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {lines.map((line, index) => (
                <tr key={line.key}>
                  <td className="whitespace-nowrap py-2 pr-2 font-mono">{line.sku}</td>
                  <td className="py-2 pr-2">{line.description}</td>
                  <td className="py-2 pr-2">{reasonLabel.get(line.reason)}</td>
                  <td className="py-2 pr-2 text-right">{line.quantity}</td>
                  <td className="py-2 text-right font-semibold">{money(summary.lineValues[index])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="ml-auto mt-4 grid w-64 max-w-full grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-xs">
            <dt>Return value ({summary.units} units)</dt><dd className="text-right">{money(summary.returnValue)}</dd>
            {summary.restockingFee > 0 && <><dt>Restocking fee ({header.feePct}% of {money(summary.feeableValue)})</dt><dd className="text-right">-{money(summary.restockingFee)}</dd></>}
            <dt className="border-t border-slate-300 pt-1 font-bold text-slate-900">Credit due on approval</dt><dd className="border-t border-slate-300 pt-1 text-right font-bold text-slate-900">{money(summary.creditDue)}</dd>
          </dl>
          {header.notes && <p className="mt-4 whitespace-pre-line text-xs text-slate-600"><span className="font-semibold">Notes: </span>{header.notes}</p>}
          <p className="mt-5 rounded-md border border-slate-300 p-2 text-[11px] text-slate-600">Write <span className="font-mono font-semibold">{header.number || 'the RMA number'}</span> on the outside of the box. The credit is issued once the goods arrive and pass inspection.</p>
          <div className="mt-6 grid grid-cols-2 gap-6 text-[11px] text-slate-500">
            <p className="border-t border-slate-300 pt-1">Received by / date</p>
            <p className="border-t border-slate-300 pt-1">Inspected by / condition</p>
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row print:hidden">
          <button type="button" onClick={() => window.print()} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold">
            <Printer className="h-4 w-4" aria-hidden="true" /> Print or save as PDF
          </button>
          <a href={RMA_FORM_XLSX} download className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold hover:bg-white/[0.08]">
            <Download className="h-4 w-4" aria-hidden="true" /> Download Excel template
          </a>
        </div>
      </div>
    </div>
  );
}

export function RmaFormPage() {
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
                <PackageOpen className="h-4 w-4" aria-hidden="true" /> Free template, no sign-up
              </div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Free RMA form template
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">with reasons and restocking fee</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Fill in the original order, the items coming back and why, and print a return merchandise authorization with its RMA number. The credit due works itself out, with a restocking fee only where the buyer changed their mind. Or download the Excel RMA form.
              </p>
              <div className="mt-8 flex justify-center">
                <a href={RMA_FORM_XLSX} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-6 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.14]">
                  <Download className="h-4 w-4" aria-hidden="true" /> Download the Excel template (.xlsx)
                </a>
              </div>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28 print:p-0">
            <div className="mx-auto max-w-[1180px]"><RmaFormBuilder /></div>
          </section>

          <ToolNextStep text="Handling returns by email and spreadsheet? Spark Inventory opens each return against the shipped order, puts good units back in stock and raises the credit note for you." />

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">The RMA process</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How a return merchandise authorization works</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">An RMA turns “can I send this back?” into a numbered, approved return that receiving can match the moment the box arrives.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={60} className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {rmaSteps.map((step, index) => (
                  <RevealItem key={step.title} index={index}>
                    <article className="h-full rounded-3xl border border-white/[0.08] bg-[#090d15] p-6">
                      <span className="font-mono text-xs text-cyan-300">{String(index + 1).padStart(2, '0')}</span>
                      <h3 className="mt-4 text-base font-semibold">{step.title}</h3>
                      <p className="mt-3 text-sm leading-6 text-[#8b95a8]">{step.body}</p>
                    </article>
                  </RevealItem>
                ))}
              </ScrollReveal>
              <p className="mt-8 text-sm leading-7 text-[#8b95a8]">Once the goods are back, raise a <Link to="/credit-memo-template/" className={link}>credit memo</Link> against the original invoice. Log the returned units on a <Link to="/goods-received-note-template/" className={link}>goods received note</Link> so stock is counted the day they arrive.</p>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Return reason codes</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Return reasons, fees and what happens to the stock</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">A reason on every line tells you whether to charge a restocking fee and where the unit goes after inspection. Over time it shows which products, suppliers or listings cause returns.</p>
              </ScrollReveal>
              <ScrollReveal className="mt-10 overflow-x-auto rounded-3xl border border-white/[0.08] bg-[#090d15]">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="border-b border-white/[0.08] text-xs uppercase tracking-wide text-white/45">
                    <tr><th scope="col" className="p-4 font-semibold">Reason</th><th scope="col" className="p-4 font-semibold">Restocking fee?</th><th scope="col" className="p-4 font-semibold">Usual disposition</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {returnReasons.map((reason) => (
                      <tr key={reason.id}><th scope="row" className="p-4 font-semibold">{reason.label}</th><td className="p-4 text-[#b8bfcc]">{reason.sellerFault ? 'No, seller’s fault' : 'Can apply'}</td><td className="p-4 text-[#b8bfcc]">{reason.disposition}</td></tr>
                    ))}
                  </tbody>
                </table>
              </ScrollReveal>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the template</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Returns that fix stock and the books together</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A form tracks one return. The work is everything after it: getting units back on hand, crediting the customer at the right price and keeping returns out of your demand numbers. <Link to="/features/sales/" className={link}>Spark Inventory sales</Link> does that from the order.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">RMA form FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">RMA questions</h2>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {rmaFormFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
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
