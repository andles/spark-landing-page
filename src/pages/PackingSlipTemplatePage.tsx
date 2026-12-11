import { useId, useState } from 'react';
import { ArrowRight, CircleCheck, Download, FileText, LayoutTemplate, PackageCheck, Plus, Printer, ScanLine, Sparkles, Trash2, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculatePackingSlip, packingSlipFaqs, packingSlipFields } from '../content/packingSlip';

export const PACKING_SLIP_TEMPLATE_XLSX = '/templates/packing-slip-template.xlsx';

// Every card describes behavior already shipped in the Spark monorepo
// (ship lists with packages, ShippingReport.GetPackingSlipReport per package
// with ship-to, bill-to, warehouse and item SKU, name and units; packing_slip
// in Setup > Report templates; pick and pack by scan on mobile); keep it that
// way when editing.
const sparkCards = [
  { Icon: ScanLine, title: 'Pick and pack by scan', body: 'Pick orders and pack them into packages on a ship list, on the web or by scanning with the mobile app.' },
  { Icon: FileText, title: 'A slip for every package', body: 'Spark prints a packing slip for each package with the ship-to and bill-to addresses, the shipping warehouse, and each item’s SKU, name and units.' },
  { Icon: LayoutTemplate, title: 'Your layout', body: 'Adjust the packing slip layout in Spark’s report templates, alongside your invoices, delivery notes and pick lists.' },
  { Icon: Truck, title: 'Stock that stays right', body: 'Shipping takes the stock out of inventory, so what you show customers matches what is still on the shelf.' },
];

interface DraftLine {
  key: number;
  sku: string;
  description: string;
  ordered: string;
  shipped: string;
}

// Example rows only. The page says so next to the form.
const exampleLines: DraftLine[] = [
  { key: 1, sku: 'MUG-12', description: 'Ceramic mug, 12 oz', ordered: '12', shipped: '12' },
  { key: 2, sku: 'CAR-1L', description: 'Glass carafe, 1 L', ordered: '6', shipped: '4' },
];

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

function PackingSlipBuilder() {
  const id = useId();
  const [header, setHeader] = useState({ orderNumber: 'SO-1001', orderDate: '', shipDate: '', shipVia: '', tracking: '', box: '1 of 1', sender: '', shipTo: '', billTo: '', notes: '' });
  const [lines, setLines] = useState<DraftLine[]>(exampleLines);
  const [nextKey, setNextKey] = useState(3);

  const setField = (name: keyof typeof header) => (value: string) => setHeader((current) => ({ ...current, [name]: value }));
  const setLine = (key: number, name: keyof Omit<DraftLine, 'key'>, value: string) => setLines((current) => current.map((line) => (line.key === key ? { ...line, [name]: value } : line)));
  const addLine = () => {
    setLines((current) => [...current, { key: nextKey, sku: '', description: '', ordered: '', shipped: '' }]);
    setNextKey((k) => k + 1);
  };
  const removeLine = (key: number) => setLines((current) => current.filter((line) => line.key !== key));

  const totals = calculatePackingSlip(lines.map((line) => ({ sku: line.sku, description: line.description, ordered: Number(line.ordered), shipped: Number(line.shipped) })));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr] print:block">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8 print:hidden">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Fill in your packing slip</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <TextField id={`${id}-order`} label="Order number" value={header.orderNumber} onChange={setField('orderNumber')} />
          <TextField id={`${id}-odate`} label="Order date" type="date" value={header.orderDate} onChange={setField('orderDate')} />
          <TextField id={`${id}-sdate`} label="Ship date" type="date" value={header.shipDate} onChange={setField('shipDate')} />
          <TextField id={`${id}-via`} label="Ship via" placeholder="Carrier and service" value={header.shipVia} onChange={setField('shipVia')} />
          <TextField id={`${id}-track`} label="Tracking number" value={header.tracking} onChange={setField('tracking')} />
          <TextField id={`${id}-box`} label="Box" value={header.box} onChange={setField('box')} />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <TextField id={`${id}-from`} label="From (your business)" placeholder="Name and return address" value={header.sender} onChange={setField('sender')} />
          <TextField id={`${id}-shipto`} label="Ship to" placeholder="Customer name and address" value={header.shipTo} onChange={setField('shipTo')} />
          <TextField id={`${id}-billto`} label="Bill to (optional)" placeholder="If different" value={header.billTo} onChange={setField('billTo')} />
        </div>

        <div className="mt-6 space-y-3">
          {lines.map((line, index) => (
            <fieldset key={line.key} className="grid grid-cols-[1fr_1fr] gap-2 rounded-xl border border-white/[0.06] p-3 sm:grid-cols-[0.9fr_1.8fr_0.7fr_0.7fr_auto]">
              <legend className="sr-only">Line {index + 1}</legend>
              <input aria-label={`Line ${index + 1} SKU`} placeholder="SKU" value={line.sku} onChange={(e) => setLine(line.key, 'sku', e.target.value)} className={inputClass} />
              <input aria-label={`Line ${index + 1} description`} placeholder="Description" value={line.description} onChange={(e) => setLine(line.key, 'description', e.target.value)} className={inputClass} />
              <input aria-label={`Line ${index + 1} quantity ordered`} placeholder="Ordered" type="number" min={0} inputMode="numeric" value={line.ordered} onChange={(e) => setLine(line.key, 'ordered', e.target.value)} className={inputClass} />
              <input aria-label={`Line ${index + 1} quantity shipped`} placeholder="Shipped" type="number" min={0} inputMode="numeric" value={line.shipped} onChange={(e) => setLine(line.key, 'shipped', e.target.value)} className={inputClass} />
              <button type="button" onClick={() => removeLine(line.key)} aria-label={`Remove line ${index + 1}`} className="flex h-9 w-9 items-center justify-center justify-self-end rounded-lg border border-white/[0.1] text-white/50 hover:text-white">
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
          <textarea id={`${id}-notes`} rows={2} placeholder="Gift message, handling notes or return instructions" value={header.notes} onChange={(e) => setField('notes')(e.target.value)} className={`mt-1.5 ${inputClass}`} />
        </label>
        <p className="mt-5 text-xs leading-5 text-amber-100/60">The two lines are example values. Nothing you type leaves your browser.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start print:static">
        <div className="rounded-2xl bg-white p-6 text-[13px] leading-5 text-slate-800 shadow-xl sm:p-8 print:rounded-none print:p-0 print:shadow-none" aria-label="Packing slip preview">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xl font-bold tracking-tight text-slate-900">PACKING SLIP</p>
              <p className="mt-1 whitespace-pre-line text-slate-600">{header.sender || 'Your business'}</p>
            </div>
            <dl className="grid grid-cols-[auto_auto] gap-x-3 text-right text-xs">
              <dt className="font-semibold">Order</dt><dd>{header.orderNumber || '-'}</dd>
              <dt className="font-semibold">Order date</dt><dd>{header.orderDate || '-'}</dd>
              <dt className="font-semibold">Ship date</dt><dd>{header.shipDate || '-'}</dd>
              <dt className="font-semibold">Ship via</dt><dd>{header.shipVia || '-'}</dd>
              {header.tracking && <><dt className="font-semibold">Tracking</dt><dd className="break-all">{header.tracking}</dd></>}
              <dt className="font-semibold">Box</dt><dd>{header.box || '-'}</dd>
            </dl>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 text-xs">
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">Ship to</p><p className="mt-1 whitespace-pre-line">{header.shipTo || '-'}</p></div>
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">Bill to</p><p className="mt-1 whitespace-pre-line">{header.billTo || 'Same as ship to'}</p></div>
          </div>
          <table className="mt-5 w-full text-left text-xs">
            <thead className="border-b border-slate-300 text-slate-500">
              <tr><th scope="col" className="py-2 pr-2 font-semibold">SKU</th><th scope="col" className="py-2 pr-2 font-semibold">Description</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Ordered</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Shipped</th><th scope="col" className="py-2 text-right font-semibold">Backordered</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {lines.map((line, index) => (
                <tr key={line.key}>
                  <td className="py-2 pr-2 font-mono">{line.sku}</td>
                  <td className="py-2 pr-2">{line.description}</td>
                  <td className="py-2 pr-2 text-right">{line.ordered}</td>
                  <td className="py-2 pr-2 text-right font-semibold">{line.shipped}</td>
                  <td className="py-2 text-right">{totals.backordered[index] ? totals.backordered[index] : ''}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-slate-300 font-semibold">
              <tr><td className="py-2 pr-2" colSpan={2}>Total units</td><td className="py-2 pr-2 text-right">{totals.totalOrdered}</td><td className="py-2 pr-2 text-right">{totals.totalShipped}</td><td className="py-2 text-right">{totals.totalBackordered || ''}</td></tr>
            </tfoot>
          </table>
          {totals.partial && <p className="mt-3 text-xs text-slate-600">Backordered items will ship separately.</p>}
          {header.notes && <p className="mt-4 whitespace-pre-line text-xs text-slate-600"><span className="font-semibold">Notes: </span>{header.notes}</p>}
          <p className="mt-6 text-[11px] text-slate-500">Please check the items against this slip. Questions or returns: contact us with your order number.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row print:hidden">
          <button type="button" onClick={() => window.print()} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold">
            <Printer className="h-4 w-4" aria-hidden="true" /> Print or save as PDF
          </button>
          <a href={PACKING_SLIP_TEMPLATE_XLSX} download className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold hover:bg-white/[0.08]">
            <Download className="h-4 w-4" aria-hidden="true" /> Download Excel template
          </a>
        </div>
      </div>
    </div>
  );
}

export function PackingSlipTemplatePage() {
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
                <PackageCheck className="h-4 w-4" aria-hidden="true" /> Free template, no sign-up
              </div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Free packing slip template
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">Excel, Google Sheets and PDF</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Fill in the order, the ship-to address and what is in the box, and print it or save it as a PDF. Partial shipment? Backordered units work themselves out. Or download the Excel packing slip template.
              </p>
              <div className="mt-8 flex justify-center">
                <a href={PACKING_SLIP_TEMPLATE_XLSX} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-6 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.14]">
                  <Download className="h-4 w-4" aria-hidden="true" /> Download the Excel template (.xlsx)
                </a>
              </div>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28 print:p-0">
            <div className="mx-auto max-w-[1180px]"><PackingSlipBuilder /></div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">What goes on a packing slip</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">The fields every packing slip needs</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">A packing slip tells whoever opens the box what should be inside. Get it right and they can check the delivery in a minute; leave something off and you get a support call about a missing item that was only backordered.</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Buying the stock first? Use the free <Link to="/purchase-order-template/" className={link}>purchase order template</Link>. Keeping a stock list? Try the <Link to="/inventory-template/" className={link}>inventory template</Link>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <ol className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {packingSlipFields.map((field, index) => (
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
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Print packing slips straight from the order</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">Typing slips by hand works for a few orders a day. After that, the slip should come from the order you already have. <Link to="/features/warehousing/" className={link}>Spark Inventory warehousing</Link> does that as you pack.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Packing slip FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Packing slip template questions</h2>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {packingSlipFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24 print:hidden">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $250K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Ship what you have, reorder before you run out</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into live reorder recommendations and draft purchase orders, so the next order is in stock when it comes in.</p>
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
