import { useId, useState } from 'react';
import { ArrowRight, CircleCheck, ClipboardList, Download, FileCheck2, Plus, Printer, ShieldCheck, Sparkles, Trash2, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculateRequisition, requisitionFaqs, requisitionSteps } from '../content/purchaseRequisition';

export const REQUISITION_TEMPLATE_XLSX = '/templates/purchase-requisition-template.xlsx';

// Every card describes behavior already shipped in the Spark monorepo
// (PurchaseOrderApprovalPolicy: orders wait in Waiting Approval until a user
// with the approval permission approves; purchase_order.create require_approval
// rules; UserApprovedId records the approver). Spark has no separate
// requisition document; keep it that way when editing.
const sparkCards = [
  { Icon: ShieldCheck, title: 'Approval before it is issued', body: 'A purchase order can wait for approval, and only users with the approval permission can approve it.' },
  { Icon: FileCheck2, title: 'Rules that hold big orders', body: 'Add a rule that holds new purchase orders for approval, so spending gets a second look before a supplier sees it.' },
  { Icon: UserCheck, title: 'Who approved it, on record', body: 'Spark records who approved each order, so there is no question later about who said yes.' },
];

interface DraftLine { key: number; item: string; description: string; quantity: string; unitCost: string }

// Example rows only. The page says so next to the form.
const exampleLines: DraftLine[] = [
  { key: 1, item: 'BOX-12', description: 'Shipping boxes, 12 x 9 x 4', quantity: '500', unitCost: '0.62' },
  { key: 2, item: 'TAPE-48', description: 'Packing tape, 48 mm', quantity: '36', unitCost: '3.25' },
];

const usd = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const inputClass = 'w-full rounded-lg border border-white/[0.1] bg-[#06080d] px-3 py-2 text-sm text-white outline-none focus:border-cyan-300/50';
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';

function TextField({ id, label, value, onChange, type = 'text', placeholder }: { id: string; label: string; value: string; onChange: (value: string) => void; type?: string; placeholder?: string }) {
  return (
    <label htmlFor={id} className="block">
      <span className="text-xs font-medium text-white/70">{label}</span>
      <input id={id} type={type} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} className={`mt-1.5 ${inputClass}`} />
    </label>
  );
}

function RequisitionBuilder() {
  const id = useId();
  const [header, setHeader] = useState({ number: 'REQ-0001', date: '', requestedBy: '', department: '', needed: '', supplier: '', company: '', reason: '', approver: '', extra: '' });
  const [lines, setLines] = useState<DraftLine[]>(exampleLines);
  const [nextKey, setNextKey] = useState(3);
  const setField = (name: keyof typeof header) => (value: string) => setHeader((current) => ({ ...current, [name]: value }));
  const setLine = (key: number, name: keyof Omit<DraftLine, 'key'>, value: string) => setLines((current) => current.map((line) => (line.key === key ? { ...line, [name]: value } : line)));
  const addLine = () => {
    setLines((current) => [...current, { key: nextKey, item: '', description: '', quantity: '', unitCost: '' }]);
    setNextKey((k) => k + 1);
  };
  const removeLine = (key: number) => setLines((current) => current.filter((line) => line.key !== key));
  const totals = calculateRequisition(lines.map((line) => ({ quantity: Number(line.quantity), unitCost: Number(line.unitCost) })), Number(header.extra));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr] print:block">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8 print:hidden">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Fill in your purchase requisition</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <TextField id={`${id}-no`} label="Requisition no." value={header.number} onChange={setField('number')} />
          <TextField id={`${id}-date`} label="Date" type="date" value={header.date} onChange={setField('date')} />
          <TextField id={`${id}-needed`} label="Date needed" type="date" value={header.needed} onChange={setField('needed')} />
          <TextField id={`${id}-by`} label="Requested by" value={header.requestedBy} onChange={setField('requestedBy')} />
          <TextField id={`${id}-dept`} label="Department" value={header.department} onChange={setField('department')} />
          <TextField id={`${id}-supplier`} label="Suggested supplier" value={header.supplier} onChange={setField('supplier')} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField id={`${id}-company`} label="Your business" value={header.company} onChange={setField('company')} />
          <TextField id={`${id}-approver`} label="Approver" value={header.approver} onChange={setField('approver')} />
        </div>
        <div className="mt-6 space-y-3">
          {lines.map((line, index) => (
            <fieldset key={line.key} className="grid grid-cols-3 gap-2 rounded-xl border border-white/[0.06] p-3 sm:grid-cols-[0.9fr_1.8fr_0.6fr_0.8fr_auto]">
              <legend className="sr-only">Line {index + 1}</legend>
              <input aria-label={`Line ${index + 1} item`} placeholder="Item / SKU" value={line.item} onChange={(e) => setLine(line.key, 'item', e.target.value)} className={inputClass} />
              <input aria-label={`Line ${index + 1} description`} placeholder="Description" value={line.description} onChange={(e) => setLine(line.key, 'description', e.target.value)} className={`col-span-2 sm:col-span-1 ${inputClass}`} />
              <input aria-label={`Line ${index + 1} quantity`} placeholder="Qty" type="number" min={0} inputMode="numeric" value={line.quantity} onChange={(e) => setLine(line.key, 'quantity', e.target.value)} className={inputClass} />
              <input aria-label={`Line ${index + 1} estimated unit cost`} placeholder="Unit cost" type="number" min={0} step="0.01" inputMode="decimal" value={line.unitCost} onChange={(e) => setLine(line.key, 'unitCost', e.target.value)} className={inputClass} />
              <button type="button" onClick={() => removeLine(line.key)} aria-label={`Remove line ${index + 1}`} className="flex h-9 w-9 items-center justify-center justify-self-end rounded-lg border border-white/[0.1] text-white/50 hover:text-white"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
            </fieldset>
          ))}
          <button type="button" onClick={addLine} className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/[0.08]"><Plus className="h-4 w-4" aria-hidden="true" /> Add line</button>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-[2fr_1fr]">
          <TextField id={`${id}-reason`} label="Reason for purchase" value={header.reason} onChange={setField('reason')} />
          <TextField id={`${id}-extra`} label="Tax and shipping, est. ($)" type="number" value={header.extra} onChange={setField('extra')} />
        </div>
        <p className="mt-5 text-xs leading-5 text-amber-100/60">The two lines are example values. Nothing you type leaves your browser.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start print:static">
        <div className="overflow-x-auto rounded-2xl bg-white p-6 text-[13px] leading-5 text-slate-800 shadow-xl sm:p-8 print:rounded-none print:p-0 print:shadow-none" aria-label="Purchase requisition preview">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xl font-bold tracking-tight text-slate-900">PURCHASE REQUISITION</p>
              <p className="mt-1 text-slate-600">{header.company || 'Your business'}</p>
            </div>
            <dl className="grid grid-cols-[auto_auto] gap-x-3 text-right text-xs">
              <dt className="font-semibold">No.</dt><dd>{header.number || '-'}</dd>
              <dt className="font-semibold">Date</dt><dd>{header.date || '-'}</dd>
              <dt className="font-semibold">Needed by</dt><dd>{header.needed || '-'}</dd>
            </dl>
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-3 text-xs">
            <div><dt className="font-semibold uppercase tracking-wide text-slate-500">Requested by</dt><dd>{header.requestedBy || '-'}</dd></div>
            <div><dt className="font-semibold uppercase tracking-wide text-slate-500">Department</dt><dd>{header.department || '-'}</dd></div>
            <div><dt className="font-semibold uppercase tracking-wide text-slate-500">Supplier</dt><dd>{header.supplier || '-'}</dd></div>
          </dl>
          <table className="mt-4 w-full text-left text-xs">
            <thead className="border-b border-slate-300 text-slate-500">
              <tr><th scope="col" className="py-2 pr-2 font-semibold">Item</th><th scope="col" className="py-2 pr-2 font-semibold">Description</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Qty</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Unit cost</th><th scope="col" className="py-2 text-right font-semibold">Total</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {lines.map((line, index) => (
                <tr key={line.key}>
                  <td className="py-2 pr-2 font-mono">{line.item}</td>
                  <td className="py-2 pr-2">{line.description}</td>
                  <td className="py-2 pr-2 text-right">{line.quantity}</td>
                  <td className="py-2 pr-2 text-right">{line.unitCost === '' ? '' : usd(Number(line.unitCost) || 0)}</td>
                  <td className="py-2 text-right">{line.quantity === '' || line.unitCost === '' ? '' : usd(totals.lineTotals[index])}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-slate-300">
              <tr><td className="py-1.5 pr-2 text-right" colSpan={4}>Subtotal</td><td className="py-1.5 text-right">{usd(totals.subtotal)}</td></tr>
              <tr><td className="py-1.5 pr-2 text-right" colSpan={4}>Tax and shipping (est.)</td><td className="py-1.5 text-right">{usd(totals.total - totals.subtotal)}</td></tr>
              <tr className="font-semibold"><td className="py-1.5 pr-2 text-right" colSpan={4}>Estimated total</td><td className="py-1.5 text-right">{usd(totals.total)}</td></tr>
            </tfoot>
          </table>
          <p className="mt-4 text-xs"><span className="font-semibold uppercase tracking-wide text-slate-500">Reason </span>{header.reason || '-'}</p>
          <div className="mt-6 grid grid-cols-2 gap-4 text-xs">
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">Approved by</p><p className="mt-1 border-b border-slate-300 pb-4">{header.approver}</p></div>
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">Approved / rejected, date</p><p className="mt-1 border-b border-slate-300 pb-4" /></div>
          </div>
          <p className="mt-4 text-[11px] text-slate-500">Signature: ______________________ &nbsp; PO no. issued: __________</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row print:hidden">
          <button type="button" onClick={() => window.print()} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold"><Printer className="h-4 w-4" aria-hidden="true" /> Print or save as PDF</button>
          <a href={REQUISITION_TEMPLATE_XLSX} download className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold hover:bg-white/[0.08]"><Download className="h-4 w-4" aria-hidden="true" /> Download Excel template</a>
        </div>
      </div>
    </div>
  );
}

export function PurchaseRequisitionTemplatePage() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white print:bg-white">
      <div className="print:hidden"><AgencyHeader /></div>
      <main>
        <article>
          <header className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32 print:hidden">
            <div className="absolute inset-0 dot-grid opacity-25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_50%_-5%,rgba(6,182,212,0.15),transparent_65%)]" />
            <ScrollReveal className="relative z-10 mx-auto max-w-[960px] text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs text-cyan-200"><ClipboardList className="h-4 w-4" aria-hidden="true" /> Free template, no sign-up</div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Free purchase requisition template
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">Excel, Google Sheets and PDF</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">Request what you need to buy, with quantities, estimated costs and a reason, and get it approved before a purchase order goes out. Print it, save it as a PDF, or download the Excel requisition form.</p>
              <div className="mt-8 flex justify-center">
                <a href={REQUISITION_TEMPLATE_XLSX} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-6 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.14]"><Download className="h-4 w-4" aria-hidden="true" /> Download the Excel template (.xlsx)</a>
              </div>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28 print:p-0"><div className="mx-auto max-w-[1180px]"><RequisitionBuilder /></div></section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Requisition to order</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How the purchase requisition process works</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">The requisition asks; the <Link to="/purchase-order-template/" className={link}>purchase order</Link> commits; the <Link to="/goods-received-note-template/" className={link}>goods received note</Link> proves it arrived. For approval limits, read <Link to="/blog/purchase-order-approval-workflow/" className={link}>purchase order approval workflows</Link>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <ol className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {requisitionSteps.map((step, index) => (
                    <li key={step.name} className="flex gap-4 p-5"><span className="font-mono text-xs text-cyan-300">{String(index + 1).padStart(2, '0')}</span><div><p className="text-sm font-semibold">{step.name}</p><p className="mt-1 text-sm leading-6 text-[#8b95a8]">{step.why}</p></div></li>
                  ))}
                </ol>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the template</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Approve the purchase order itself</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A paper requisition still has to be retyped as an order. In <Link to="/features/purchasing/" className={link}>Spark Inventory purchasing</Link>, the approval happens on the purchase order before it reaches the supplier.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={60} className="mt-10 grid gap-4 md:grid-cols-3">
                {sparkCards.map(({ Icon, title, body }, index) => (
                  <RevealItem key={title} index={index}><article className="h-full rounded-3xl border border-violet-300/15 bg-violet-300/[0.03] p-6"><Icon className="h-5 w-5 text-violet-300" aria-hidden="true" /><h3 className="mt-6 text-lg font-semibold">{title}</h3><p className="mt-3 text-sm leading-6 text-[#8b95a8]">{body}</p></article></RevealItem>
                ))}
              </ScrollReveal>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.65fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Requisition FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Purchase requisition questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Approved? Turn it into an order with the <Link to="/purchase-order-template/" className={link}>purchase order template</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {requisitionFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24 print:hidden">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free for one user</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Know what to request before anyone asks</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into monthly reorder recommendations, so each request starts from what you actually need.</p>
              <ul className="mx-auto mt-6 flex max-w-xl flex-col gap-2 text-left text-sm text-white/70 sm:items-center">
                {['Free: per-SKU Demand ESP forecasts and seasonal curves', 'Free: stock-risk reports and monthly reorder recommendations', 'Solo ($99/mo): continuous forecasts, live alerts and Text with Sparki'].map((item) => <li key={item} className="flex items-center gap-3"><CircleCheck className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />{item}</li>)}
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
