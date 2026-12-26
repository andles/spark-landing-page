import { useId, useState } from 'react';
import { ArrowRight, BookOpenCheck, CircleCheck, ClipboardList, Download, MapPin, PackageSearch, Plus, Printer, ScanLine, Sparkles, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import ToolNextStep from '../agency/ToolNextStep';
import { calculateGrn, grnFaqs, grnSteps } from '../content/goodsReceivedNote';

export const GRN_TEMPLATE_XLSX = '/templates/goods-received-note-template.xlsx';

// Every card describes behavior already shipped in the Spark monorepo
// (PurchaseOrderReceivingMcpTools: receive line by line with a put-away
// location, partial deliveries, short shipments, over-receipts, MarkAsMissing,
// the delivery receipt and the receiving accounting entry; mobile scan
// receiving); keep it that way when editing.
const sparkCards = [
  { Icon: ScanLine, title: 'Receive by scan', body: 'Receive a purchase order line by line on the web, or scan items in with the mobile app as the boxes are opened.' },
  { Icon: MapPin, title: 'Put away as you receive', body: 'Choose where each item goes as you receive it, so on-hand stock is right by location the moment the delivery is checked.' },
  { Icon: PackageSearch, title: 'Short and over deliveries', body: 'Partial deliveries, short shipments and over-receipts are recorded on the line, and short units can be marked missing.' },
  { Icon: BookOpenCheck, title: 'Receipt and ledger entry', body: 'Spark creates the delivery receipt and the receiving accounting entry, ready to check against the supplier’s invoice.' },
];

interface DraftLine {
  key: number;
  sku: string;
  description: string;
  ordered: string;
  received: string;
  rejected: string;
  reason: string;
}

// Example rows only. The page says so next to the form.
const exampleLines: DraftLine[] = [
  { key: 1, sku: 'MUG-12', description: 'Ceramic mug, 12 oz', ordered: '48', received: '48', rejected: '2', reason: '2 chipped' },
  { key: 2, sku: 'CAR-1L', description: 'Glass carafe, 1 L', ordered: '24', received: '20', rejected: '0', reason: '4 to follow' },
];

const inputClass = 'w-full rounded-lg border border-white/[0.1] bg-[#06080d] px-3 py-2 text-sm text-white outline-none focus:border-cyan-300/50';
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const signed = (value: number) => (value > 0 ? `+${value}` : String(value));

function TextField({ id, label, value, onChange, type = 'text', placeholder }: { id: string; label: string; value: string; onChange: (value: string) => void; type?: string; placeholder?: string }) {
  return (
    <label htmlFor={id} className="block">
      <span className="text-xs font-medium text-white/70">{label}</span>
      <input id={id} type={type} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} className={`mt-1.5 ${inputClass}`} />
    </label>
  );
}

function GrnBuilder() {
  const id = useId();
  const [header, setHeader] = useState({ grnNumber: 'GRN-0001', dateReceived: '', supplier: '', poNumber: 'PO-1001', deliveryNote: '', carrier: '', company: '', receivedBy: '', location: '' });
  const [lines, setLines] = useState<DraftLine[]>(exampleLines);
  const [nextKey, setNextKey] = useState(3);

  const setField = (name: keyof typeof header) => (value: string) => setHeader((current) => ({ ...current, [name]: value }));
  const setLine = (key: number, name: keyof Omit<DraftLine, 'key'>, value: string) => setLines((current) => current.map((line) => (line.key === key ? { ...line, [name]: value } : line)));
  const addLine = () => {
    setLines((current) => [...current, { key: nextKey, sku: '', description: '', ordered: '', received: '', rejected: '', reason: '' }]);
    setNextKey((k) => k + 1);
  };
  const removeLine = (key: number) => setLines((current) => current.filter((line) => line.key !== key));

  const totals = calculateGrn(lines.map((line) => ({ sku: line.sku, description: line.description, ordered: Number(line.ordered), received: Number(line.received), rejected: Number(line.rejected) })));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr] print:block">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8 print:hidden">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Fill in your goods received note</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <TextField id={`${id}-grn`} label="GRN number" value={header.grnNumber} onChange={setField('grnNumber')} />
          <TextField id={`${id}-date`} label="Date received" type="date" value={header.dateReceived} onChange={setField('dateReceived')} />
          <TextField id={`${id}-po`} label="PO number" value={header.poNumber} onChange={setField('poNumber')} />
          <TextField id={`${id}-supplier`} label="Supplier" value={header.supplier} onChange={setField('supplier')} />
          <TextField id={`${id}-dn`} label="Delivery note no." value={header.deliveryNote} onChange={setField('deliveryNote')} />
          <TextField id={`${id}-carrier`} label="Carrier" value={header.carrier} onChange={setField('carrier')} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <TextField id={`${id}-company`} label="Your business" placeholder="Name and receiving address" value={header.company} onChange={setField('company')} />
          <TextField id={`${id}-by`} label="Received by" value={header.receivedBy} onChange={setField('receivedBy')} />
          <TextField id={`${id}-loc`} label="Put-away location" value={header.location} onChange={setField('location')} />
        </div>

        <div className="mt-6 space-y-3">
          {lines.map((line, index) => (
            <fieldset key={line.key} className="grid grid-cols-3 gap-2 rounded-xl border border-white/[0.06] p-3 sm:grid-cols-[0.9fr_1.6fr_0.7fr_0.7fr_0.7fr_auto]">
              <legend className="sr-only">Line {index + 1}</legend>
              <input aria-label={`Line ${index + 1} SKU`} placeholder="SKU" value={line.sku} onChange={(e) => setLine(line.key, 'sku', e.target.value)} className={inputClass} />
              <input aria-label={`Line ${index + 1} description`} placeholder="Description" value={line.description} onChange={(e) => setLine(line.key, 'description', e.target.value)} className={`col-span-2 sm:col-span-1 ${inputClass}`} />
              <input aria-label={`Line ${index + 1} quantity ordered`} placeholder="Ordered" type="number" min={0} inputMode="numeric" value={line.ordered} onChange={(e) => setLine(line.key, 'ordered', e.target.value)} className={inputClass} />
              <input aria-label={`Line ${index + 1} quantity received`} placeholder="Received" type="number" min={0} inputMode="numeric" value={line.received} onChange={(e) => setLine(line.key, 'received', e.target.value)} className={inputClass} />
              <input aria-label={`Line ${index + 1} quantity rejected`} placeholder="Rejected" type="number" min={0} inputMode="numeric" value={line.rejected} onChange={(e) => setLine(line.key, 'rejected', e.target.value)} className={inputClass} />
              <button type="button" onClick={() => removeLine(line.key)} aria-label={`Remove line ${index + 1}`} className="flex h-9 w-9 items-center justify-center justify-self-end rounded-lg border border-white/[0.1] text-white/50 hover:text-white">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <input aria-label={`Line ${index + 1} reason or notes`} placeholder="Reason for rejection or shortage" value={line.reason} onChange={(e) => setLine(line.key, 'reason', e.target.value)} className={`col-span-3 sm:col-span-6 ${inputClass}`} />
            </fieldset>
          ))}
          <button type="button" onClick={addLine} className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/[0.08]">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add line
          </button>
        </div>
        <p className="mt-5 text-xs leading-5 text-amber-100/60">The two lines are example values. Nothing you type leaves your browser.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start print:static">
        <div className="overflow-x-auto rounded-2xl bg-white p-6 text-[13px] leading-5 text-slate-800 shadow-xl sm:p-8 print:rounded-none print:p-0 print:shadow-none" aria-label="Goods received note preview">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xl font-bold tracking-tight text-slate-900">GOODS RECEIVED NOTE</p>
              <p className="mt-1 whitespace-pre-line text-slate-600">{header.company || 'Your business'}</p>
            </div>
            <dl className="grid grid-cols-[auto_auto] gap-x-3 text-right text-xs">
              <dt className="font-semibold">GRN</dt><dd>{header.grnNumber || '-'}</dd>
              <dt className="font-semibold">Received</dt><dd>{header.dateReceived || '-'}</dd>
              <dt className="font-semibold">PO</dt><dd>{header.poNumber || '-'}</dd>
              <dt className="font-semibold">Delivery note</dt><dd>{header.deliveryNote || '-'}</dd>
              <dt className="font-semibold">Carrier</dt><dd>{header.carrier || '-'}</dd>
            </dl>
          </div>
          <p className="mt-4 text-xs"><span className="font-semibold uppercase tracking-wide text-slate-500">Supplier </span>{header.supplier || '-'}</p>
          <table className="mt-4 w-full text-left text-xs">
            <thead className="border-b border-slate-300 text-slate-500">
              <tr><th scope="col" className="py-2 pr-2 font-semibold">SKU</th><th scope="col" className="py-2 pr-2 font-semibold">Description</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Ordered</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Received</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Rejected</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Accepted</th><th scope="col" className="py-2 text-right font-semibold">Short / over</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {lines.map((line, index) => (
                <tr key={line.key}>
                  <td className="py-2 pr-2 font-mono">{line.sku}</td>
                  <td className="py-2 pr-2">{line.description}{line.reason && <span className="block text-[11px] text-slate-500">{line.reason}</span>}</td>
                  <td className="py-2 pr-2 text-right">{line.ordered}</td>
                  <td className="py-2 pr-2 text-right">{line.received}</td>
                  <td className="py-2 pr-2 text-right">{line.rejected && Number(line.rejected) > 0 ? line.rejected : ''}</td>
                  <td className="py-2 pr-2 text-right font-semibold">{line.received === '' ? '' : totals.accepted[index]}</td>
                  <td className={`py-2 text-right ${totals.variance[index] < 0 ? 'text-rose-700' : ''}`}>{line.received === '' || line.ordered === '' || totals.variance[index] === 0 ? '' : signed(totals.variance[index])}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-slate-300 font-semibold">
              <tr><td className="py-2 pr-2" colSpan={2}>Totals</td><td className="py-2 pr-2 text-right">{totals.totalOrdered}</td><td className="py-2 pr-2 text-right">{totals.totalReceived}</td><td className="py-2 pr-2 text-right">{totals.totalRejected || ''}</td><td className="py-2 pr-2 text-right">{totals.totalAccepted}</td><td className="py-2 text-right">{totals.totalReceived - totals.totalOrdered === 0 ? '' : signed(totals.totalReceived - totals.totalOrdered)}</td></tr>
            </tfoot>
          </table>
          {(totals.shortLines > 0 || totals.overLines > 0) && <p className="mt-3 text-xs text-slate-600">{totals.shortLines > 0 && `${totals.shortLines} line${totals.shortLines === 1 ? '' : 's'} short. `}{totals.overLines > 0 && `${totals.overLines} line${totals.overLines === 1 ? '' : 's'} over. `}Check the supplier’s invoice against the accepted quantities.</p>}
          <div className="mt-6 grid grid-cols-2 gap-4 text-xs">
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">Received by</p><p className="mt-1 border-b border-slate-300 pb-4">{header.receivedBy}</p></div>
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">Put away to</p><p className="mt-1 border-b border-slate-300 pb-4">{header.location}</p></div>
          </div>
          <p className="mt-4 text-[11px] text-slate-500">Signature: ______________________</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row print:hidden">
          <button type="button" onClick={() => window.print()} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold">
            <Printer className="h-4 w-4" aria-hidden="true" /> Print or save as PDF
          </button>
          <a href={GRN_TEMPLATE_XLSX} download className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold hover:bg-white/[0.08]">
            <Download className="h-4 w-4" aria-hidden="true" /> Download Excel template
          </a>
        </div>
      </div>
    </div>
  );
}

export function GoodsReceivedNoteTemplatePage() {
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
                <ClipboardList className="h-4 w-4" aria-hidden="true" /> Free template, no sign-up
              </div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Free goods received note template
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">Excel, Google Sheets and PDF</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Record what arrived against the purchase order: quantity received, rejected and accepted, with short and over deliveries worked out per line. Print it for signature, save it as a PDF, or download the Excel GRN template.
              </p>
              <div className="mt-8 flex justify-center">
                <a href={GRN_TEMPLATE_XLSX} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-6 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.14]">
                  <Download className="h-4 w-4" aria-hidden="true" /> Download the Excel template (.xlsx)
                </a>
              </div>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28 print:p-0">
            <div className="mx-auto max-w-[1180px]"><GrnBuilder /></div>
          </section>

          <ToolNextStep text="Receiving every delivery on paper? Spark Inventory checks each receipt against the purchase order and updates stock as it arrives." />

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Receiving a delivery</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to fill in a goods received note</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">The GRN sits between the order and the invoice. Start from the free <Link to="/purchase-order-template/" className={link}>purchase order template</Link>, record the delivery here, and use both to check the bill with a <Link to="/blog/three-way-match-inventory-purchase-orders/" className={link}>three-way match</Link>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <ol className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {grnSteps.map((step, index) => (
                    <li key={step.name} className="flex gap-4 p-5">
                      <span className="font-mono text-xs text-cyan-300">{String(index + 1).padStart(2, '0')}</span>
                      <div><p className="text-sm font-semibold">{step.name}</p><p className="mt-1 text-sm leading-6 text-[#8b95a8]">{step.why}</p></div>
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
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Receive straight against the purchase order</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A paper GRN still has to be typed into the stock list and passed to accounts. <Link to="/features/purchasing/" className={link}>Spark Inventory purchasing</Link> records the receipt where the order already lives.</p>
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

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.65fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">GRN FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Goods received note questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Shipping the other way? Use the <Link to="/packing-slip-template/" className={link}>packing slip template</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {grnFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24 print:hidden">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $150K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Order the right amount before it arrives</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into live reorder recommendations and draft purchase orders, so each delivery is the quantity you actually need.</p>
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
