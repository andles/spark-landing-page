import { useId, useState } from 'react';
import { ArrowRight, BellRing, CircleCheck, ClipboardCheck, Download, FileText, Mail, PackageCheck, Plus, Printer, Sparkles, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculatePurchaseOrder, purchaseOrderFaqs, purchaseOrderFields } from '../content/purchaseOrderTemplate';

export const PURCHASE_ORDER_TEMPLATE_XLSX = '/templates/purchase-order-template.xlsx';

// Every card describes behavior already shipped in the Spark monorepo
// (reorder recommendations to draft POs, PurchaseOrderApprovalPolicy,
// PurchaseOrderDocumentMailer, receiving); keep it that way when editing.
const sparkCards = [
  { Icon: BellRing, title: 'Quantities worked out for you', body: 'Demand ESP forecasts every SKU, and Spark nets the forecast against stock on hand and on order and the supplier’s lead time to propose how much to order.' },
  { Icon: FileText, title: 'Draft POs you review', body: 'Recommendations become draft purchase orders grouped by supplier, with the reasoning attached. Change any line before you approve.' },
  { Icon: ClipboardCheck, title: 'Approval before it goes out', body: 'Only people you give approval permission can approve a purchase order, and Spark records who approved it, so nothing is ordered without sign-off.' },
  { Icon: Mail, title: 'Sent to the supplier', body: 'Email the approved PO to the supplier from Spark, and keep their replies and documents on the order.' },
  { Icon: PackageCheck, title: 'Receive against the PO', body: 'Receive on the web or by scanning on the mobile app. Short and over deliveries are flagged on the line, and stock updates as you receive.' },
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
  { key: 1, sku: 'MUG-12', description: 'Ceramic mug, 12 oz', quantity: '120', unitCost: '3.40' },
  { key: 2, sku: 'BOX-S', description: 'Gift box, small', quantity: '120', unitCost: '0.85' },
];

const money = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const inputClass = 'w-full rounded-lg border border-white/[0.1] bg-[#06080d] px-3 py-2 text-sm text-white outline-none focus:border-cyan-300/50';

function TextField({ id, label, value, onChange, type = 'text', placeholder }: { id: string; label: string; value: string; onChange: (value: string) => void; type?: string; placeholder?: string }) {
  return (
    <label htmlFor={id} className="block">
      <span className="text-xs font-medium text-white/70">{label}</span>
      <input id={id} type={type} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} className={`mt-1.5 ${inputClass}`} />
    </label>
  );
}

function PurchaseOrderBuilder() {
  const id = useId();
  const [header, setHeader] = useState({ poNumber: 'PO-1001', orderDate: '', requiredBy: '', buyer: '', supplier: '', shipTo: '', terms: 'Net 30', notes: '' });
  const [lines, setLines] = useState<DraftLine[]>(exampleLines);
  const [nextKey, setNextKey] = useState(3);
  const [taxPct, setTaxPct] = useState('0');
  const [shipping, setShipping] = useState('0');

  const setField = (name: keyof typeof header) => (value: string) => setHeader((current) => ({ ...current, [name]: value }));
  const setLine = (key: number, name: keyof Omit<DraftLine, 'key'>, value: string) => setLines((current) => current.map((line) => (line.key === key ? { ...line, [name]: value } : line)));
  const addLine = () => {
    setLines((current) => [...current, { key: nextKey, sku: '', description: '', quantity: '', unitCost: '' }]);
    setNextKey((k) => k + 1);
  };
  const removeLine = (key: number) => setLines((current) => current.filter((line) => line.key !== key));

  const totals = calculatePurchaseOrder(
    lines.map((line) => ({ sku: line.sku, description: line.description, quantity: Number(line.quantity), unitCost: Number(line.unitCost) })),
    Number(taxPct),
    Number(shipping),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr] print:block">
      <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8 print:hidden">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Fill in your purchase order</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <TextField id={`${id}-po`} label="PO number" value={header.poNumber} onChange={setField('poNumber')} />
          <TextField id={`${id}-date`} label="Order date" type="date" value={header.orderDate} onChange={setField('orderDate')} />
          <TextField id={`${id}-req`} label="Required by" type="date" value={header.requiredBy} onChange={setField('requiredBy')} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField id={`${id}-buyer`} label="Your company" placeholder="Company name and address" value={header.buyer} onChange={setField('buyer')} />
          <TextField id={`${id}-supplier`} label="Supplier" placeholder="Supplier name and contact" value={header.supplier} onChange={setField('supplier')} />
          <TextField id={`${id}-ship`} label="Ship to" placeholder="Warehouse or store address" value={header.shipTo} onChange={setField('shipTo')} />
          <TextField id={`${id}-terms`} label="Payment terms" value={header.terms} onChange={setField('terms')} />
        </div>

        <div className="mt-6 space-y-3">
          {lines.map((line, index) => (
            <fieldset key={line.key} className="grid grid-cols-[1fr_1fr] gap-2 rounded-xl border border-white/[0.06] p-3 sm:grid-cols-[0.9fr_1.6fr_0.6fr_0.8fr_auto]">
              <legend className="sr-only">Line {index + 1}</legend>
              <input aria-label={`Line ${index + 1} SKU`} placeholder="SKU" value={line.sku} onChange={(e) => setLine(line.key, 'sku', e.target.value)} className={inputClass} />
              <input aria-label={`Line ${index + 1} description`} placeholder="Description" value={line.description} onChange={(e) => setLine(line.key, 'description', e.target.value)} className={inputClass} />
              <input aria-label={`Line ${index + 1} quantity`} placeholder="Qty" type="number" min={0} inputMode="decimal" value={line.quantity} onChange={(e) => setLine(line.key, 'quantity', e.target.value)} className={inputClass} />
              <input aria-label={`Line ${index + 1} unit cost in dollars`} placeholder="Unit $" type="number" min={0} step="any" inputMode="decimal" value={line.unitCost} onChange={(e) => setLine(line.key, 'unitCost', e.target.value)} className={inputClass} />
              <button type="button" onClick={() => removeLine(line.key)} aria-label={`Remove line ${index + 1}`} className="flex h-9 w-9 items-center justify-center justify-self-end rounded-lg border border-white/[0.1] text-white/50 hover:text-white">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </fieldset>
          ))}
          <button type="button" onClick={addLine} className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/[0.08]">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add line
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <TextField id={`${id}-tax`} label="Tax rate (%)" type="number" value={taxPct} onChange={setTaxPct} />
          <TextField id={`${id}-shipping`} label="Shipping ($)" type="number" value={shipping} onChange={setShipping} />
        </div>
        <label htmlFor={`${id}-notes`} className="mt-4 block">
          <span className="text-xs font-medium text-white/70">Notes</span>
          <textarea id={`${id}-notes`} rows={2} value={header.notes} onChange={(e) => setField('notes')(e.target.value)} className={`mt-1.5 ${inputClass}`} />
        </label>
        <p className="mt-5 text-xs leading-5 text-amber-100/60">The two lines are example values. Nothing you type leaves your browser.</p>
      </div>

      <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start print:static">
        <div id="po-print" className="rounded-2xl bg-white p-6 text-[13px] leading-5 text-slate-800 shadow-xl sm:p-8 print:rounded-none print:p-0 print:shadow-none" aria-label="Purchase order preview">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xl font-bold tracking-tight text-slate-900">PURCHASE ORDER</p>
              <p className="mt-1 whitespace-pre-line text-slate-600">{header.buyer || 'Your company'}</p>
            </div>
            <dl className="grid grid-cols-[auto_auto] gap-x-3 text-right text-xs">
              <dt className="font-semibold">PO number</dt><dd>{header.poNumber || '-'}</dd>
              <dt className="font-semibold">Order date</dt><dd>{header.orderDate || '-'}</dd>
              <dt className="font-semibold">Required by</dt><dd>{header.requiredBy || '-'}</dd>
              <dt className="font-semibold">Terms</dt><dd>{header.terms || '-'}</dd>
            </dl>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 text-xs">
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">Supplier</p><p className="mt-1">{header.supplier || '-'}</p></div>
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">Ship to</p><p className="mt-1">{header.shipTo || '-'}</p></div>
          </div>
          <table className="mt-5 w-full text-left text-xs">
            <thead className="border-b border-slate-300 text-slate-500">
              <tr><th scope="col" className="py-2 pr-2 font-semibold">SKU</th><th scope="col" className="py-2 pr-2 font-semibold">Description</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Qty</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Unit</th><th scope="col" className="py-2 text-right font-semibold">Total</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {lines.map((line, index) => (
                <tr key={line.key}>
                  <td className="py-2 pr-2 font-mono">{line.sku}</td>
                  <td className="py-2 pr-2">{line.description}</td>
                  <td className="py-2 pr-2 text-right">{line.quantity}</td>
                  <td className="py-2 pr-2 text-right">{line.unitCost === '' ? '' : money(Number(line.unitCost) || 0)}</td>
                  <td className="py-2 text-right">{money(totals.lineTotals[index] ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="ml-auto mt-4 grid w-56 grid-cols-2 gap-y-1 text-xs">
            <dt>Subtotal</dt><dd className="text-right">{money(totals.subtotal)}</dd>
            <dt>Tax</dt><dd className="text-right">{money(totals.tax)}</dd>
            <dt>Shipping</dt><dd className="text-right">{money(totals.shipping)}</dd>
            <dt className="border-t border-slate-300 pt-1 text-sm font-bold">Total</dt><dd className="border-t border-slate-300 pt-1 text-right text-sm font-bold">{money(totals.total)}</dd>
          </dl>
          {header.notes && <p className="mt-4 whitespace-pre-line text-xs text-slate-600"><span className="font-semibold">Notes: </span>{header.notes}</p>}
          <div className="mt-8 grid grid-cols-2 gap-6 text-xs text-slate-500">
            <p className="border-t border-slate-300 pt-1">Approved by</p>
            <p className="border-t border-slate-300 pt-1">Date</p>
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row print:hidden">
          <button type="button" onClick={() => window.print()} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold">
            <Printer className="h-4 w-4" aria-hidden="true" /> Print or save as PDF
          </button>
          <a href={PURCHASE_ORDER_TEMPLATE_XLSX} download className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold hover:bg-white/[0.08]">
            <Download className="h-4 w-4" aria-hidden="true" /> Download Excel template
          </a>
        </div>
      </div>
    </div>
  );
}

export function PurchaseOrderTemplatePage() {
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
                Free purchase order template
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">Excel, Google Sheets and PDF</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Fill in the form below and print it or save it as a PDF, or download the Excel template with the totals already worked out. Both open in Google Sheets.
              </p>
              <div className="mt-8 flex justify-center">
                <a href={PURCHASE_ORDER_TEMPLATE_XLSX} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-6 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.14]">
                  <Download className="h-4 w-4" aria-hidden="true" /> Download the Excel template (.xlsx)
                </a>
              </div>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28 print:p-0">
            <div className="mx-auto max-w-[1180px]">
              <PurchaseOrderBuilder />
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">What goes on a PO</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">The 10 fields every purchase order needs</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">A purchase order is the document you send a supplier to say what you want to buy, how many, at what price and by when. Once the supplier accepts it, it is the record you check their invoice and delivery against. The template above includes every one of these fields.</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Not sure how a PO differs from the supplier’s bill? Read <a href="/blog/purchase-order-vs-invoice/" className="font-semibold text-cyan-300 underline underline-offset-4 hover:text-white">purchase order vs invoice</a> and how a <a href="/blog/three-way-match-inventory-purchase-orders/" className="font-semibold text-cyan-300 underline underline-offset-4 hover:text-white">three-way match</a> catches billing mistakes.</p>
              </ScrollReveal>
              <ScrollReveal>
                <ol className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {purchaseOrderFields.map((field, index) => (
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">The hard part is the quantity</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Let Spark draft the purchase order for you</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A template makes the PO look right. Deciding what goes on it takes sales history, stock on hand and lead times. To work it out by hand, use the <Link to="/reorder-point-calculator/" className="font-semibold text-cyan-300 underline underline-offset-4 hover:text-white">reorder point</Link> and <Link to="/eoq-calculator/" className="font-semibold text-cyan-300 underline underline-offset-4 hover:text-white">EOQ</Link> calculators. Or let <Link to="/features/purchasing/" className="font-semibold text-cyan-300 underline underline-offset-4 hover:text-white">Spark purchasing</Link> do it for every SKU.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={60} className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Purchase order FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Purchase order template questions</h2>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {purchaseOrderFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24 print:hidden">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $250K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Stop filling in purchase orders by hand</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Spark forecasts every SKU and recommends what to reorder each month. Paid plans turn those into draft purchase orders you approve.</p>
              <ul className="mx-auto mt-6 flex max-w-xl flex-col gap-2 text-left text-sm text-white/70 sm:items-center">
                {['Free under $250K: full platform, Demand ESP forecasts, and draft POs with starter Sparki', 'Unlimited users, SKUs, and warehouses on every plan', 'Paid (from $149/mo): full Sparki AI, Text with Sparki, and 14-day free trial'].map((item) => <li key={item} className="flex items-center gap-3"><CircleCheck className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />{item}</li>)}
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
