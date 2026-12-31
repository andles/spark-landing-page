import { useId, useState } from 'react';
import { ArrowRight, Boxes, CircleCheck, Download, FileText, Globe2, PackageCheck, Plus, Printer, Sparkles, Trash2, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import ToolNextStep from '../agency/ToolNextStep';
import { calculateCommercialInvoice, commercialInvoiceFaqs, commercialInvoiceFields, hsCodeLooksValid, incoterms } from '../content/commercialInvoice';
import { fieldClass, rowLabelClass, rowListClass, rowWideClass, removeButtonWideClass, selectClass } from '../components/toolForm';
import { ToolTextField } from '../components/ToolTextField';

export const COMMERCIAL_INVOICE_XLSX = '/templates/commercial-invoice-template.xlsx';

// Every card describes behavior already shipped in the Spark monorepo
// (ShipListMcpTools: the packing screen records each package's box, weight,
// shipping method, tracking number and contents, including picked lots,
// expiries and serials; ship_out takes the shipped units out of stock against
// the order. InvoiceMcpTools.create_invoice bills the shipped units at the
// order's prices). Spark does not file customs paperwork, so no card says it
// does. Keep it that way when editing.
const sparkCards = [
  { Icon: PackageCheck, title: 'Every package on record', body: 'Pack orders on the packing screen and each package keeps its box, weight, shipping method, tracking number and contents.' },
  { Icon: Boxes, title: 'Lots and serials per box', body: 'Lot-, expiry- and serial-tracked items record exactly which lots or serials went into which package.' },
  { Icon: Truck, title: 'Stock leaves when it ships', body: 'Shipping a packed list takes the units out of inventory against the order, so stock counts stay right.' },
  { Icon: FileText, title: 'Invoice what shipped', body: 'Generate the invoice from the sales order. It bills the shipped units at the order’s prices, ready for your accounting.' },
];

const currencies = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'MXN', 'CNY', 'JPY'] as const;
const exportReasons = ['Sale', 'Sample (no commercial value)', 'Gift', 'Repair and return', 'Return of goods'] as const;

interface DraftLine {
  key: number;
  description: string;
  hsCode: string;
  origin: string;
  quantity: string;
  unitValue: string;
  unitWeight: string;
}

// Example rows only. The page says so next to the form.
const exampleLines: DraftLine[] = [
  { key: 1, description: 'Men’s cotton T-shirts, knitted', hsCode: '6109.10', origin: 'United States', quantity: '120', unitValue: '4.25', unitWeight: '0.35' },
  { key: 2, description: 'Stainless steel water bottles, 750 ml', hsCode: '7323.93', origin: 'United States', quantity: '40', unitValue: '12.50', unitWeight: '1.2' },
];

const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';

function CommercialInvoiceBuilder() {
  const id = useId();
  const [header, setHeader] = useState({ number: 'CI-1001', date: '', currency: 'USD', incoterm: 'FCA', place: '', reason: exportReasons[0] as string, exporter: '', importer: '', shipTo: '', packages: '', weightUnit: 'kg', freight: '', insurance: '', other: '', signer: '' });
  const [lines, setLines] = useState<DraftLine[]>(exampleLines);
  const [nextKey, setNextKey] = useState(3);

  const setField = (name: keyof typeof header) => (value: string) => setHeader((current) => ({ ...current, [name]: value }));
  const setLine = (key: number, name: keyof Omit<DraftLine, 'key'>, value: string) => setLines((current) => current.map((line) => (line.key === key ? { ...line, [name]: value } : line)));
  const addLine = () => {
    setLines((current) => [...current, { key: nextKey, description: '', hsCode: '', origin: '', quantity: '', unitValue: '', unitWeight: '' }]);
    setNextKey((k) => k + 1);
  };

  const totals = calculateCommercialInvoice(
    lines.map((line) => ({ quantity: Number(line.quantity), unitValue: Number(line.unitValue), unitWeight: Number(line.unitWeight) })),
    { freight: Number(header.freight), insurance: Number(header.insurance), other: Number(header.other) },
  );
  const money = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: header.currency });
  const badCodes = lines.filter((line) => line.hsCode.trim() !== '' && !hsCodeLooksValid(line.hsCode)).length;
  const missingCodes = lines.filter((line) => line.description.trim() !== '' && line.hsCode.trim() === '').length;
  const term = incoterms.find((t) => t.code === header.incoterm);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr] print:block">
      <div className="@container min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8 print:hidden">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Fill in your commercial invoice</p>
        <div className="mt-5 grid grid-cols-2 gap-4 @xl:grid-cols-3">
          <ToolTextField id={`${id}-number`} label="Invoice number" value={header.number} onChange={setField('number')} />
          <ToolTextField id={`${id}-date`} label="Date" type="date" value={header.date} onChange={setField('date')} />
          <label htmlFor={`${id}-currency`} className="block min-w-0">
            <span className="block truncate text-xs font-medium text-white/70">Currency</span>
            <select id={`${id}-currency`} value={header.currency} onChange={(e) => setField('currency')(e.target.value)} className={`mt-1.5 ${selectClass}`}>
              {currencies.map((code) => <option key={code}>{code}</option>)}
            </select>
          </label>
          <label htmlFor={`${id}-unit`} className="block min-w-0">
            <span className="block truncate text-xs font-medium text-white/70">Weight unit</span>
            <select id={`${id}-unit`} value={header.weightUnit} onChange={(e) => setField('weightUnit')(e.target.value)} className={`mt-1.5 ${selectClass}`}>
              <option value="kg">kg</option>
              <option value="lb">lb</option>
            </select>
          </label>
          <label htmlFor={`${id}-incoterm`} className="block min-w-0">
            <span className="block truncate text-xs font-medium text-white/70">Incoterm</span>
            <select id={`${id}-incoterm`} value={header.incoterm} onChange={(e) => setField('incoterm')(e.target.value)} className={`mt-1.5 ${selectClass}`}>
              {incoterms.map((t) => <option key={t.code} value={t.code}>{t.code}</option>)}
            </select>
          </label>
          <ToolTextField id={`${id}-place`} label="Named place" placeholder="City or port" value={header.place} onChange={setField('place')} />
          <label htmlFor={`${id}-reason`} className="col-span-2 block min-w-0 @xl:col-span-3">
            <span className="block truncate text-xs font-medium text-white/70">Reason for export</span>
            <select id={`${id}-reason`} value={header.reason} onChange={(e) => setField('reason')(e.target.value)} className={`mt-1.5 ${selectClass}`}>
              {exportReasons.map((reason) => <option key={reason}>{reason}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-4 grid gap-4 @lg:grid-cols-2">
          <ToolTextField id={`${id}-exporter`} label="Exporter (shipper)" placeholder="Name, address, tax ID" value={header.exporter} onChange={setField('exporter')} />
          <ToolTextField id={`${id}-importer`} label="Importer (consignee)" placeholder="Name, address, tax ID" value={header.importer} onChange={setField('importer')} />
          <div className="@lg:col-span-2"><ToolTextField id={`${id}-shipto`} label="Ship to" placeholder="If different from the importer" value={header.shipTo} onChange={setField('shipTo')} /></div>
        </div>

        <div className={`mt-6 ${rowListClass}`}>
          {lines.map((line, index) => (
            <fieldset key={line.key} className={rowWideClass}>
              <legend className="sr-only">Line {index + 1}</legend>
              <label className="col-span-6 block @lg:col-span-8"><span className={rowLabelClass}>Description</span><input aria-label={`Line ${index + 1} description`} value={line.description} onChange={(e) => setLine(line.key, 'description', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-3 block @lg:col-span-4"><span className={rowLabelClass}>HS code</span><input aria-label={`Line ${index + 1} HS code`} value={line.hsCode} onChange={(e) => setLine(line.key, 'hsCode', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-4 block @lg:col-span-4"><span className={rowLabelClass}>Origin</span><input aria-label={`Line ${index + 1} country of origin`} value={line.origin} onChange={(e) => setLine(line.key, 'origin', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-3 block @lg:col-span-2"><span className={rowLabelClass}>Qty</span><input aria-label={`Line ${index + 1} quantity`} type="number" min={0} inputMode="decimal" value={line.quantity} onChange={(e) => setLine(line.key, 'quantity', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-4 block @lg:col-span-3"><span className={rowLabelClass}>Unit value</span><input aria-label={`Line ${index + 1} unit value`} type="number" min={0} step="0.01" inputMode="decimal" value={line.unitValue} onChange={(e) => setLine(line.key, 'unitValue', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <label className="col-span-3 block @lg:col-span-3"><span className={rowLabelClass}>Unit wt.</span><input aria-label={`Line ${index + 1} net weight per unit`} type="number" min={0} step="any" inputMode="decimal" value={line.unitWeight} onChange={(e) => setLine(line.key, 'unitWeight', e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
              <button type="button" onClick={() => setLines((current) => current.filter((l) => l.key !== line.key))} aria-label={`Remove line ${index + 1}`} className={removeButtonWideClass}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </fieldset>
          ))}
          <button type="button" onClick={addLine} className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/[0.08]">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add line
          </button>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4">
          <ToolTextField id={`${id}-freight`} label="Freight" type="number" placeholder="0" value={header.freight} onChange={setField('freight')} />
          <ToolTextField id={`${id}-insurance`} label="Insurance" type="number" placeholder="0" value={header.insurance} onChange={setField('insurance')} />
          <ToolTextField id={`${id}-other`} label="Other" type="number" placeholder="0" value={header.other} onChange={setField('other')} />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4">
          <ToolTextField id={`${id}-packages`} label="Packages" type="number" value={header.packages} onChange={setField('packages')} />
          <div className="col-span-2"><ToolTextField id={`${id}-signer`} label="Signed by (name and title)" value={header.signer} onChange={setField('signer')} /></div>
        </div>
        <p className="mt-5 text-xs leading-5 text-amber-100/60">The two lines, their HS codes and weights are example values; check every code against the tariff. Nothing you type leaves your browser.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start print:static">
        <div className="overflow-x-auto rounded-2xl bg-white p-6 text-[13px] leading-5 text-slate-800 shadow-xl sm:p-8 print:rounded-none print:p-0 print:shadow-none" aria-label="Commercial invoice preview">
          <div className="flex items-start justify-between gap-4">
            <p className="text-xl font-bold tracking-tight text-slate-900">COMMERCIAL INVOICE</p>
            <dl className="grid grid-cols-[auto_auto] gap-x-3 text-right text-xs">
              <dt className="font-semibold">Invoice no.</dt><dd className="whitespace-nowrap">{header.number || '-'}</dd>
              <dt className="font-semibold">Date</dt><dd>{header.date || '-'}</dd>
              <dt className="font-semibold">Incoterm</dt><dd className="whitespace-nowrap">{header.incoterm}{header.place ? ` ${header.place}` : ''}</dd>
              <dt className="font-semibold">Currency</dt><dd>{header.currency}</dd>
              <dt className="font-semibold">Reason</dt><dd>{header.reason}</dd>
            </dl>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3 text-xs">
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">Exporter</p><p className="mt-1 whitespace-pre-line">{header.exporter || '-'}</p></div>
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">Importer</p><p className="mt-1 whitespace-pre-line">{header.importer || '-'}</p></div>
            <div><p className="font-semibold uppercase tracking-wide text-slate-500">Ship to</p><p className="mt-1 whitespace-pre-line">{header.shipTo || header.importer || '-'}</p></div>
          </div>
          <table className="mt-5 w-full text-left text-xs">
            <thead className="border-b border-slate-300 text-slate-500">
              <tr><th scope="col" className="py-2 pr-2 font-semibold">Description</th><th scope="col" className="py-2 pr-2 font-semibold">HS code</th><th scope="col" className="py-2 pr-2 font-semibold">Origin</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Qty</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Unit</th><th scope="col" className="py-2 pr-2 text-right font-semibold">Weight</th><th scope="col" className="py-2 text-right font-semibold">Value</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {lines.map((line, index) => (
                <tr key={line.key}>
                  <td className="py-2 pr-2">{line.description}</td>
                  <td className={`whitespace-nowrap py-2 pr-2 font-mono ${line.hsCode && !hsCodeLooksValid(line.hsCode) ? 'text-amber-700' : ''}`}>{line.hsCode}</td>
                  <td className="py-2 pr-2">{line.origin}</td>
                  <td className="py-2 pr-2 text-right">{line.quantity}</td>
                  <td className="py-2 pr-2 text-right">{line.unitValue === '' ? '' : money(Number(line.unitValue) || 0)}</td>
                  <td className="whitespace-nowrap py-2 pr-2 text-right">{totals.lineWeights[index] > 0 ? `${totals.lineWeights[index]} ${header.weightUnit}` : ''}</td>
                  <td className="py-2 text-right font-semibold">{money(totals.lineValues[index])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 flex flex-wrap items-start justify-between gap-4 text-xs">
            <dl className="grid grid-cols-[auto_auto] gap-x-3 gap-y-1">
              <dt>Packages</dt><dd>{header.packages || '-'}</dd>
              <dt>Units</dt><dd>{totals.units}</dd>
              <dt>Net weight</dt><dd>{totals.totalWeight} {header.weightUnit}</dd>
            </dl>
            <dl className="ml-auto grid w-60 max-w-full grid-cols-[1fr_auto] gap-x-4 gap-y-1">
              <dt>Goods value</dt><dd className="text-right">{money(totals.goodsValue)}</dd>
              <dt>Freight</dt><dd className="text-right">{money(Number(header.freight) > 0 ? Number(header.freight) : 0)}</dd>
              <dt>Insurance</dt><dd className="text-right">{money(Number(header.insurance) > 0 ? Number(header.insurance) : 0)}</dd>
              {Number(header.other) > 0 && <><dt>Other</dt><dd className="text-right">{money(Number(header.other))}</dd></>}
              <dt className="border-t border-slate-300 pt-1 font-bold text-slate-900">Invoice total</dt><dd className="border-t border-slate-300 pt-1 text-right font-bold text-slate-900">{money(totals.invoiceTotal)}</dd>
            </dl>
          </div>
          <p className="mt-6 text-[11px] text-slate-500">I declare that the information on this invoice is true and correct, and that the goods originate in the countries shown.</p>
          <div className="mt-6 grid grid-cols-2 gap-6 text-[11px] text-slate-500">
            <p className="border-t border-slate-300 pt-1">{header.signer || 'Name, title and signature'}</p>
            <p className="border-t border-slate-300 pt-1">Date</p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-5 text-sm text-[#b8bfcc] print:hidden" aria-live="polite">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Before you ship</p>
          <ul className="mt-3 space-y-2">
            {term && <li><span className="font-semibold text-white/85">{term.code}, {term.name}:</span> the seller {term.seller.charAt(0).toLowerCase() + term.seller.slice(1)}</li>}
            {badCodes > 0 && <li className="text-amber-200">{badCodes === 1 ? '1 HS code does' : `${badCodes} HS codes do`} not look like 6 to 10 digits.</li>}
            {missingCodes > 0 && <li className="text-amber-200">{missingCodes === 1 ? '1 line has' : `${missingCodes} lines have`} no HS code yet.</li>}
            {badCodes === 0 && missingCodes === 0 && <li className="text-emerald-200">Every line has an HS code in the right shape. Check each one against the tariff.</li>}
          </ul>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row print:hidden">
          <button type="button" onClick={() => window.print()} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold">
            <Printer className="h-4 w-4" aria-hidden="true" /> Print or save as PDF
          </button>
          <a href={COMMERCIAL_INVOICE_XLSX} download className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold hover:bg-white/[0.08]">
            <Download className="h-4 w-4" aria-hidden="true" /> Download Excel template
          </a>
        </div>
      </div>
    </div>
  );
}

export function CommercialInvoiceTemplatePage() {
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
                <Globe2 className="h-4 w-4" aria-hidden="true" /> Free template, no sign-up
              </div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Free commercial invoice template
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">for international shipping</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Fill in the exporter, importer, HS codes, country of origin, values and weights, and print a commercial invoice for customs or save it as a PDF. Totals, weights and the Incoterm are filled in for you. Or download the Excel commercial invoice template.
              </p>
              <div className="mt-8 flex justify-center">
                <a href={COMMERCIAL_INVOICE_XLSX} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-6 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.14]">
                  <Download className="h-4 w-4" aria-hidden="true" /> Download the Excel template (.xlsx)
                </a>
              </div>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28 print:p-0">
            <div className="mx-auto max-w-[1180px]"><CommercialInvoiceBuilder /></div>
          </section>

          <ToolNextStep text="Shipping orders abroad from a spreadsheet? Spark Inventory records every package's weight, contents and tracking, and invoices each order for what shipped." />

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">What goes on a commercial invoice</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">What customs needs to clear the goods</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">A missing HS code or a vague description is the usual reason a shipment sits in customs. Send a <Link to="/packing-slip-template/" className={link}>packing list</Link> with matching numbers, and use a <Link to="/proforma-invoice-template/" className={link}>proforma invoice</Link> for the quote before the sale.</p>
              </ScrollReveal>
              <ScrollReveal>
                <ol className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {commercialInvoiceFields.map((field, index) => (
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Incoterms 2020</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Which Incoterm goes on the invoice?</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">The Incoterm says where the seller’s job ends, and so whether freight and insurance are part of the price. Put the one agreed in the sale, with the named place.</p>
              </ScrollReveal>
              <ScrollReveal className="mt-10 overflow-x-auto rounded-3xl border border-white/[0.08] bg-[#090d15]">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="border-b border-white/[0.08] text-xs uppercase tracking-wide text-white/45">
                    <tr><th scope="col" className="p-4 font-semibold">Rule</th><th scope="col" className="p-4 font-semibold">Name</th><th scope="col" className="p-4 font-semibold">The seller</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {incoterms.map((t) => <tr key={t.code}><th scope="row" className="p-4 font-mono font-semibold">{t.code}</th><td className="p-4 text-[#b8bfcc]">{t.name}</td><td className="p-4 text-[#b8bfcc]">{t.seller}</td></tr>)}
                  </tbody>
                </table>
              </ScrollReveal>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the template</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Know what is in every box</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">The weights and contents on a commercial invoice come from packing. <Link to="/features/warehousing/" className={link}>Spark Inventory warehousing</Link> records them as you pack and ship.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Commercial invoice FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Commercial invoice questions</h2>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {commercialInvoiceFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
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
