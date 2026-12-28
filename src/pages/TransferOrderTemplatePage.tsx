import { useId, useState } from 'react';
import { ArrowLeftRight, ArrowRight, CalendarClock, CircleCheck, Download, Lightbulb, Lock, Plus, Printer, ScanLine, Sparkles, Trash2, TriangleAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import ToolNextStep from '../agency/ToolNextStep';
import { summarizeTransfer, transferOrderFaqs, transferOrderFields, transferOrderSteps } from '../content/transferOrder';
import { fieldClass, rowClass, removeButtonClass, textareaClass } from '../components/toolForm';
import { ToolTextField } from '../components/ToolTextField';

export const TRANSFER_ORDER_TEMPLATE_XLSX = '/templates/transfer-order-template.xlsx';

// Every card describes behavior already shipped in the Spark monorepo
// (TransferOrderMcpTools.CreateTransferOrder: draft reserves nothing, submit
// checks source on-hand and reserves, then pick/pack/ship; transfer
// recommendations point at it; TransferArrivalMcpTools expected arrival date);
// keep it that way when editing.
const sparkCards = [
  { Icon: Lock, title: 'Stock reserved when you submit', body: 'A transfer starts as a draft that holds nothing. Submitting it checks the sending warehouse has the units and reserves them, so they are not sold twice.' },
  { Icon: ScanLine, title: 'Pick, pack and ship like any order', body: 'The sending warehouse works the transfer through the same pick, pack and ship steps as a sales order.' },
  { Icon: CalendarClock, title: 'Expected arrival on the order', body: 'Set the date the stock should land, so the receiving warehouse and production planning know what is coming.' },
  { Icon: Lightbulb, title: 'Recommendations that say where', body: 'When one location runs short while another has plenty, a transfer recommendation points at the move to make.' },
];

interface DraftLine {
  key: number;
  sku: string;
  description: string;
  quantity: string;
  unitCost: string;
}

// Example rows only. The page says so next to the form.
const exampleLines: DraftLine[] = [
  { key: 1, sku: 'MUG-12', description: 'Ceramic mug, 12 oz', quantity: '48', unitCost: '2.35' },
  { key: 2, sku: 'CAR-1L', description: 'Glass carafe, 1 L', quantity: '12', unitCost: '7.10' },
];

const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const money = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });


function TransferOrderBuilder() {
  const id = useId();
  const [header, setHeader] = useState({ number: 'TO-1001', transferDate: '', expectedArrival: '', requestedBy: '', approvedBy: '', shipVia: '', from: 'Main warehouse', to: 'Store 2', notes: '' });
  const [lines, setLines] = useState<DraftLine[]>(exampleLines);
  const [nextKey, setNextKey] = useState(3);

  const setField = (name: keyof typeof header) => (value: string) => setHeader((current) => ({ ...current, [name]: value }));
  const setLine = (key: number, name: keyof Omit<DraftLine, 'key'>, value: string) => setLines((current) => current.map((line) => (line.key === key ? { ...line, [name]: value } : line)));
  const addLine = () => {
    setLines((current) => [...current, { key: nextKey, sku: '', description: '', quantity: '', unitCost: '' }]);
    setNextKey((k) => k + 1);
  };
  const removeLine = (key: number) => setLines((current) => current.filter((line) => line.key !== key));

  const summary = summarizeTransfer(
    lines.map((line) => ({ sku: line.sku, description: line.description, quantity: Number(line.quantity), unitCost: Number(line.unitCost) })),
    header.from,
    header.to,
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr] print:block">
      <div className="@container min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8 print:hidden">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Fill in your transfer order</p>
        <div className="mt-5 grid grid-cols-2 gap-4 @xl:grid-cols-3">
          <ToolTextField id={`${id}-number`} label="Transfer number" value={header.number} onChange={setField('number')} />
          <ToolTextField id={`${id}-date`} label="Transfer date" type="date" value={header.transferDate} onChange={setField('transferDate')} />
          <ToolTextField id={`${id}-arrival`} label="Expected arrival" type="date" value={header.expectedArrival} onChange={setField('expectedArrival')} />
          <ToolTextField id={`${id}-requested`} label="Requested by" value={header.requestedBy} onChange={setField('requestedBy')} />
          <ToolTextField id={`${id}-approved`} label="Approved by" value={header.approvedBy} onChange={setField('approvedBy')} />
          <ToolTextField id={`${id}-via`} label="Ship via" placeholder="e.g. Own truck" value={header.shipVia} onChange={setField('shipVia')} />
        </div>
        <div className="mt-4 grid gap-4 @lg:grid-cols-2">
          <ToolTextField id={`${id}-from`} label="From location" placeholder="Warehouse, store or bin" value={header.from} onChange={setField('from')} />
          <ToolTextField id={`${id}-to`} label="To location" placeholder="Warehouse, store or bin" value={header.to} onChange={setField('to')} />
        </div>
        {summary.sameLocation && <p role="alert" className="mt-3 flex items-center gap-2 text-xs text-amber-200"><TriangleAlert className="h-4 w-4 shrink-0" aria-hidden="true" /> The from and to locations are the same. A transfer moves stock between two different places.</p>}

        <div className="@container mt-6 space-y-3">
          {lines.map((line, index) => (
            <fieldset key={line.key} className={rowClass}>
              <legend className="sr-only">Line {index + 1}</legend>
              <input aria-label={`Line ${index + 1} SKU`} placeholder="SKU" value={line.sku} onChange={(e) => setLine(line.key, 'sku', e.target.value)} className={`col-span-6 @md:col-span-2 ${fieldClass}`} />
              <input aria-label={`Line ${index + 1} description`} placeholder="Description" value={line.description} onChange={(e) => setLine(line.key, 'description', e.target.value)} className={`col-span-7 @md:col-span-4 ${fieldClass}`} />
              <input aria-label={`Line ${index + 1} quantity`} placeholder="Qty" type="number" min={0} inputMode="decimal" value={line.quantity} onChange={(e) => setLine(line.key, 'quantity', e.target.value)} className={`col-span-3 ${fieldClass}`} />
              <input aria-label={`Line ${index + 1} unit cost, optional`} placeholder="Unit cost (optional)" type="number" min={0} step="0.01" inputMode="decimal" value={line.unitCost} onChange={(e) => setLine(line.key, 'unitCost', e.target.value)} className={`col-span-4 ${fieldClass}`} />
              <button type="button" onClick={() => removeLine(line.key)} aria-label={`Remove line ${index + 1}`} className={removeButtonClass}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </fieldset>
          ))}
          <button type="button" onClick={addLine} className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/[0.08]">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add line
          </button>
        </div>
        <label htmlFor={`${id}-notes`} className="mt-4 block">
          <span className="text-xs font-medium text-white/70">Reason or notes</span>
          <textarea id={`${id}-notes`} rows={2} placeholder="Why the stock is moving, handling instructions" value={header.notes} onChange={(e) => setField('notes')(e.target.value)} className={`mt-1.5 ${textareaClass}`} />
        </label>
        <p className="mt-5 text-xs leading-5 text-amber-100/60">The locations and two lines are example values. Nothing you type leaves your browser.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start print:static">
        <div className="overflow-x-auto rounded-2xl bg-white p-6 text-[13px] leading-5 text-slate-800 shadow-xl sm:p-8 print:rounded-none print:p-0 print:shadow-none" aria-label="Transfer order preview">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xl font-bold tracking-tight text-slate-900">TRANSFER ORDER</p>
              <p className="mt-1 text-slate-600">Internal stock movement. Not an invoice.</p>
            </div>
            <dl className="grid grid-cols-[auto_auto] gap-x-3 text-right text-xs">
              <dt className="font-semibold">Transfer</dt><dd>{header.number || '-'}</dd>
              <dt className="font-semibold">Date</dt><dd>{header.transferDate || '-'}</dd>
              <dt className="font-semibold">Expected</dt><dd>{header.expectedArrival || '-'}</dd>
              <dt className="font-semibold">Ship via</dt><dd>{header.shipVia || '-'}</dd>
            </dl>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 text-xs">
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">From</p><p className="mt-1 whitespace-pre-line">{header.from || '-'}</p></div>
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">To</p><p className="mt-1 whitespace-pre-line">{header.to || '-'}</p></div>
          </div>
          <table className="mt-5 w-full text-left text-xs">
            <thead className="border-b border-slate-300 text-slate-500">
              <tr><th scope="col" className="py-2 pr-2 font-semibold">SKU</th><th scope="col" className="py-2 pr-2 font-semibold">Description</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Qty</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Unit cost</th><th scope="col" className="py-2 text-right font-semibold">Value</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {lines.map((line, index) => (
                <tr key={line.key}>
                  <td className="py-2 pr-2 font-mono">{line.sku}</td>
                  <td className="py-2 pr-2">{line.description}</td>
                  <td className="py-2 pr-2 text-right">{line.quantity}</td>
                  <td className="py-2 pr-2 text-right">{line.unitCost === '' ? '' : money(Number(line.unitCost) || 0)}</td>
                  <td className="py-2 text-right font-semibold">{line.unitCost === '' ? '' : money(summary.lineValues[index])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="ml-auto mt-4 grid w-56 max-w-full grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-xs">
            <dt>Lines</dt><dd className="text-right">{summary.lineCount}</dd>
            <dt>Units</dt><dd className="text-right">{summary.units}</dd>
            <dt className="border-t border-slate-300 pt-1 font-bold text-slate-900">Value in transit</dt><dd className="border-t border-slate-300 pt-1 text-right font-bold text-slate-900">{money(summary.value)}</dd>
          </dl>
          {header.notes && <p className="mt-4 whitespace-pre-line text-xs text-slate-600"><span className="font-semibold">Notes: </span>{header.notes}</p>}
          <div className="mt-6 grid grid-cols-2 gap-6 text-xs">
            <div><p className="font-semibold">Requested by</p><p className="mt-1 text-slate-600">{header.requestedBy || ' '}</p></div>
            <div><p className="font-semibold">Approved by</p><p className="mt-1 text-slate-600">{header.approvedBy || ' '}</p></div>
            <div><p className="font-semibold">Released by (sender)</p><p className="mt-6 border-t border-slate-400 pt-1 text-slate-500">Signature and date</p></div>
            <div><p className="font-semibold">Received by (receiver)</p><p className="mt-6 border-t border-slate-400 pt-1 text-slate-500">Signature, date and any shortage</p></div>
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row print:hidden">
          <button type="button" onClick={() => window.print()} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold">
            <Printer className="h-4 w-4" aria-hidden="true" /> Print or save as PDF
          </button>
          <a href={TRANSFER_ORDER_TEMPLATE_XLSX} download className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold hover:bg-white/[0.08]">
            <Download className="h-4 w-4" aria-hidden="true" /> Download Excel template
          </a>
        </div>
      </div>
    </div>
  );
}

export function TransferOrderTemplatePage() {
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
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" /> Free template, no sign-up
              </div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Transfer order template
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">a free stock transfer form</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Move stock between warehouses, stores or bins with a signed record at both ends. Fill in the locations and lines, then print it or save it as a PDF. Units and the value in transit add up by themselves. Or download the Excel transfer order template.
              </p>
              <div className="mt-8 flex justify-center">
                <a href={TRANSFER_ORDER_TEMPLATE_XLSX} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-6 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.14]">
                  <Download className="h-4 w-4" aria-hidden="true" /> Download the Excel template (.xlsx)
                </a>
              </div>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28 print:p-0">
            <div className="mx-auto max-w-[1180px]"><TransferOrderBuilder /></div>
          </section>

          <ToolNextStep text="Moving stock between locations on paper? Spark Inventory reserves the units when you submit a transfer and tracks it through pick, pack and ship." />

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">How a transfer works</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">The five steps of a stock transfer</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">A transfer order moves stock you already own, so total inventory does not change. Only where it sits does. What matters is that both ends agree on what left and what arrived.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={50} className="mt-10 grid gap-4 md:grid-cols-5">
                {transferOrderSteps.map((item, index) => (
                  <RevealItem key={item.step} index={index}>
                    <article className="h-full rounded-3xl border border-white/[0.08] bg-[#090d15] p-5">
                      <p className="font-mono text-xs text-cyan-300">{String(index + 1).padStart(2, '0')}</p>
                      <h3 className="mt-4 text-base font-semibold">{item.step}</h3>
                      <p className="mt-2 text-sm leading-6 text-[#8b95a8]">{item.detail}</p>
                    </article>
                  </RevealItem>
                ))}
              </ScrollReveal>
              <p className="mt-6 text-sm leading-7 text-[#8b95a8]">Buying stock from a supplier instead? Use the <Link to="/purchase-order-template/" className={link}>purchase order template</Link>. Checking a delivery in? Use the <Link to="/goods-received-note-template/" className={link}>goods received note</Link>.</p>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">What goes on a transfer order</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">The fields every transfer order needs</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">A complete transfer order means the receiving end can count what arrived and sign for it, and any shortage shows up the same day. Assign the units a place on arrival with a <Link to="/bin-location/" className={link}>bin location</Link> system.</p>
              </ScrollReveal>
              <ScrollReveal>
                <ol className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {transferOrderFields.map((field, index) => (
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
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Transfers that reserve and track themselves</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">Paper transfers work for a few moves a month. After that, stock gets sold while it is in a truck, or a shortage turns up weeks later. <Link to="/features/warehousing/" className={link}>Spark Inventory warehousing</Link> keeps each location's count right.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Transfer order FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Transfer order questions</h2>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {transferOrderFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="border-t border-white/[0.06] px-6 py-20 text-center md:px-8 lg:py-24 print:hidden">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $150K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Stock in the right place before it runs out</h2>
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
