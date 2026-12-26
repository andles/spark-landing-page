import { useId, useState } from 'react';
import { ArrowRight, Boxes, CircleCheck, ClipboardList, Download, FileSpreadsheet, Layers, Plus, Printer, ShoppingCart, Sparkles, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import ToolNextStep from '../agency/ToolNextStep';
import { bomFaqs, bomFields, calculateBom } from '../content/billOfMaterials';

export const BOM_TEMPLATE_XLSX = '/templates/bill-of-materials-template.xlsx';

// Every card describes behavior already shipped in the Spark monorepo
// (BomMcpTools: components with quantity, UoM, scrap, optional, phantom and
// sub-assembly lines, non-inventory labor and overhead lines, bulk upsert
// with a dry run; ManufacturingMcpTools.SuggestedPurchases: materials
// exploded through BOMs, netted against stock and open POs, drafted per
// supplier); keep it that way when editing.
const sparkCards = [
  { Icon: Layers, title: 'Multi-level BOMs', body: 'Components with quantity per unit, unit of measure and scrap %, plus sub-assemblies, phantom BOMs and optional lines. Labor and overhead go on as non-stock lines.' },
  { Icon: FileSpreadsheet, title: 'Load them in bulk', body: 'Bring in hundreds of BOMs at once through the ChatGPT or Claude connector, with a check-first run that flags every missing part before anything is saved.' },
  { Icon: ClipboardList, title: 'Materials for each order', body: 'For a manufacturing order, Spark explodes the BOM and nets each material against stock on hand and purchase orders due before the planned start.' },
  { Icon: ShoppingCart, title: 'Shortages become POs', body: 'What is still short is drafted as purchase orders from each material’s default supplier, one per supplier, due on the order’s start date, for you to review.' },
];

interface DraftLine {
  key: number;
  sku: string;
  description: string;
  quantityPer: string;
  unit: string;
  unitCost: string;
  scrapPct: string;
  onHand: string;
}

// Example rows only (a candle). The page says so next to the form.
const exampleLines: DraftLine[] = [
  { key: 1, sku: 'WAX-SOY', description: 'Soy wax', quantityPer: '0.5', unit: 'lb', unitCost: '2.10', scrapPct: '3', onHand: '240' },
  { key: 2, sku: 'WICK-8', description: 'Cotton wick', quantityPer: '1', unit: 'each', unitCost: '0.08', scrapPct: '2', onHand: '600' },
  { key: 3, sku: 'JAR-8', description: 'Glass jar, 8 oz', quantityPer: '1', unit: 'each', unitCost: '1.15', scrapPct: '1', onHand: '480' },
  { key: 4, sku: 'OIL-LAV', description: 'Lavender fragrance oil', quantityPer: '0.8', unit: 'oz', unitCost: '0.45', scrapPct: '2', onHand: '450' },
  { key: 5, sku: 'LID-8', description: 'Tin lid', quantityPer: '1', unit: 'each', unitCost: '0.30', scrapPct: '0', onHand: '600' },
  { key: 6, sku: 'LBL-8', description: 'Printed label', quantityPer: '1', unit: 'each', unitCost: '0.12', scrapPct: '5', onHand: '550' },
];
const MAX_LINES = 20;

const money = (value: number, digits = 2) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: digits, maximumFractionDigits: digits });
const qty = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 3 });
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const inputClass = 'w-full rounded-lg border border-white/[0.1] bg-[#06080d] px-3 py-2 text-sm text-white outline-none focus:border-cyan-300/50';
const numberInput = `${inputClass} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`;

function TextField({ id, label, value, onChange, type = 'text' }: { id: string; label: string; value: string; onChange: (value: string) => void; type?: string }) {
  return (
    <label htmlFor={id} className="block">
      <span className="text-xs font-medium text-white/70">{label}</span>
      <input id={id} type={type} min={type === 'number' ? 0 : undefined} step={type === 'number' ? 'any' : undefined} inputMode={type === 'number' ? 'decimal' : undefined} value={value} onChange={(event) => onChange(event.target.value)} className={`mt-1.5 ${type === 'number' ? numberInput : inputClass}`} />
    </label>
  );
}

function BomBuilder() {
  const id = useId();
  const [header, setHeader] = useState({ product: 'Soy candle, 8 oz', sku: 'CANDLE-8-LAV', revision: 'A', build: '500', labor: '1.50' });
  const [lines, setLines] = useState<DraftLine[]>(exampleLines);
  const [nextKey, setNextKey] = useState(exampleLines.length + 1);

  const setField = (name: keyof typeof header) => (value: string) => setHeader((current) => ({ ...current, [name]: value }));
  const setLine = (key: number, name: keyof Omit<DraftLine, 'key'>, value: string) => setLines((current) => current.map((line) => (line.key === key ? { ...line, [name]: value } : line)));
  const addLine = () => {
    if (lines.length >= MAX_LINES) return;
    setLines((current) => [...current, { key: nextKey, sku: '', description: '', quantityPer: '', unit: 'each', unitCost: '', scrapPct: '', onHand: '' }]);
    setNextKey((k) => k + 1);
  };
  const removeLine = (key: number) => setLines((current) => (current.length <= 1 ? current : current.filter((line) => line.key !== key)));
  const toNumber = (v: string) => (v.trim() === '' ? Number.NaN : Number(v));

  const result = calculateBom(
    lines.map((line) => ({ sku: line.sku, description: line.description, quantityPer: toNumber(line.quantityPer), unit: line.unit, unitCost: toNumber(line.unitCost), scrapPct: toNumber(line.scrapPct), onHand: toNumber(line.onHand) })),
    toNumber(header.build),
    toNumber(header.labor),
  );
  const shortLines = result.lines.filter((line) => line.shortfall !== null && line.shortfall > 0);
  const limiting = result.limitingLine === null ? null : result.lines[result.limitingLine];

  return (
    <div className="space-y-5 print:space-y-0">
      <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8 print:hidden">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Finished good</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="sm:col-span-2"><TextField id={`${id}-product`} label="Product name" value={header.product} onChange={setField('product')} /></div>
          <TextField id={`${id}-sku`} label="SKU" value={header.sku} onChange={setField('sku')} />
          <TextField id={`${id}-rev`} label="Revision" value={header.revision} onChange={setField('revision')} />
          <TextField id={`${id}-build`} label="Units to build" type="number" value={header.build} onChange={setField('build')} />
        </div>
        <div className="mt-4 max-w-xs"><TextField id={`${id}-labor`} label="Labor and overhead per unit ($)" type="number" value={header.labor} onChange={setField('labor')} /></div>

        <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Components per finished unit</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead>
              <tr className="text-xs text-white/50">
                <th scope="col" className="pb-2 font-medium">SKU</th>
                <th scope="col" className="pb-2 pl-2 font-medium">Description</th>
                <th scope="col" className="w-24 pb-2 pl-2 font-medium">Qty per unit</th>
                <th scope="col" className="w-20 pb-2 pl-2 font-medium">Unit</th>
                <th scope="col" className="w-24 pb-2 pl-2 font-medium">Unit cost ($)</th>
                <th scope="col" className="w-20 pb-2 pl-2 font-medium">Scrap %</th>
                <th scope="col" className="w-24 pb-2 pl-2 font-medium">On hand</th>
                <th scope="col" className="w-10 pb-2"><span className="sr-only">Remove</span></th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => (
                <tr key={line.key}>
                  <td className="py-1.5"><input aria-label={`Component ${index + 1} SKU`} value={line.sku} onChange={(e) => setLine(line.key, 'sku', e.target.value)} className={inputClass} placeholder="SKU" /></td>
                  <td className="py-1.5 pl-2"><input aria-label={`Component ${index + 1} description`} value={line.description} onChange={(e) => setLine(line.key, 'description', e.target.value)} className={inputClass} placeholder="Description" /></td>
                  <td className="py-1.5 pl-2"><input aria-label={`Component ${index + 1} quantity per finished unit`} type="number" inputMode="decimal" min={0} step="any" value={line.quantityPer} onChange={(e) => setLine(line.key, 'quantityPer', e.target.value)} className={numberInput} /></td>
                  <td className="py-1.5 pl-2"><input aria-label={`Component ${index + 1} unit of measure`} value={line.unit} onChange={(e) => setLine(line.key, 'unit', e.target.value)} className={inputClass} /></td>
                  <td className="py-1.5 pl-2"><input aria-label={`Component ${index + 1} unit cost in dollars`} type="number" inputMode="decimal" min={0} step="any" value={line.unitCost} onChange={(e) => setLine(line.key, 'unitCost', e.target.value)} className={numberInput} /></td>
                  <td className="py-1.5 pl-2"><input aria-label={`Component ${index + 1} scrap percent`} type="number" inputMode="decimal" min={0} max={100} step="any" value={line.scrapPct} onChange={(e) => setLine(line.key, 'scrapPct', e.target.value)} className={numberInput} /></td>
                  <td className="py-1.5 pl-2"><input aria-label={`Component ${index + 1} stock on hand`} type="number" inputMode="decimal" min={0} step="any" value={line.onHand} onChange={(e) => setLine(line.key, 'onHand', e.target.value)} className={numberInput} placeholder="Optional" /></td>
                  <td className="py-1.5 pl-2 text-right">
                    <button type="button" onClick={() => removeLine(line.key)} disabled={lines.length <= 1} aria-label={`Remove component ${index + 1}`} className="rounded-lg p-2 text-white/45 hover:text-white disabled:opacity-30"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" onClick={addLine} disabled={lines.length >= MAX_LINES} className="mt-3 inline-flex items-center gap-2 rounded-full border border-cyan-300/25 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/[0.08] disabled:opacity-40"><Plus className="h-4 w-4" aria-hidden="true" /> Add component</button>
        <p className="mt-5 text-xs leading-5 text-amber-100/60">The candle and its components are example values, not Spark data. Nothing you type leaves your browser.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr] print:block">
        <div className="flex min-w-0 flex-col gap-4 print:hidden" aria-live="polite">
          <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6 sm:p-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Cost per finished unit</p>
            <p className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">{money(result.totalCostPerUnit)}</p>
            <p className="mt-3 text-sm text-white/65">{money(result.materialCostPerUnit)} materials + {money(result.laborOverheadPerUnit)} labor and overhead</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-5">
              <p className="text-xs text-white/50">Cost of {qty(result.buildQuantity)} units</p>
              <p className="mt-2 text-2xl font-semibold">{money(result.totalCostForBuild, 0)}</p>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-5">
              <p className="text-xs text-white/50">Most you can build from stock</p>
              <p className="mt-2 text-2xl font-semibold">{result.maxBuildable === null ? 'n/a' : result.maxBuildable.toLocaleString('en-US')}</p>
            </div>
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-5 text-sm leading-6 text-white/70">
            {result.maxBuildable === null ? (
              <p>Enter stock on hand for every component to see shortages and how many units you can build.</p>
            ) : (
              <>
                {limiting && <p><span className="font-semibold text-white">{limiting.sku || limiting.description || 'One component'}</span> limits the build.</p>}
                {shortLines.length === 0 ? (
                  <p className="mt-2">You have enough of every component for {qty(result.buildQuantity)} units.</p>
                ) : (
                  <ul className="mt-2 space-y-1">
                    {shortLines.map((line, index) => <li key={`${line.sku}-${index}`}>Short {qty(line.shortfall as number)} {line.unit} of {line.sku || line.description || 'a component'}</li>)}
                  </ul>
                )}
              </>
            )}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <button type="button" onClick={() => window.print()} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold">
              <Printer className="h-4 w-4" aria-hidden="true" /> Print or save as PDF
            </button>
            <a href={BOM_TEMPLATE_XLSX} download className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold hover:bg-white/[0.08]">
              <Download className="h-4 w-4" aria-hidden="true" /> Download Excel template
            </a>
          </div>
        </div>

        <div className="min-w-0 overflow-x-auto rounded-2xl bg-white p-6 text-[13px] leading-5 text-slate-800 shadow-xl sm:p-8 print:overflow-visible print:rounded-none print:p-0 print:shadow-none" aria-label="Bill of materials preview">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xl font-bold tracking-tight text-slate-900">BILL OF MATERIALS</p>
              <p className="mt-1 text-slate-600">{header.product || 'Finished good'}</p>
            </div>
            <dl className="grid grid-cols-[auto_auto] gap-x-3 text-right text-xs">
              <dt className="font-semibold">SKU</dt><dd>{header.sku || '-'}</dd>
              <dt className="font-semibold">Revision</dt><dd>{header.revision || '-'}</dd>
              <dt className="font-semibold">Units to build</dt><dd>{qty(result.buildQuantity)}</dd>
            </dl>
          </div>
          <table className="mt-5 w-full min-w-[560px] text-left text-xs">
            <thead className="border-b border-slate-300 text-slate-500">
              <tr>
                <th scope="col" className="py-2 pr-2 font-semibold">SKU</th>
                <th scope="col" className="py-2 pr-2 font-semibold">Description</th>
                <th scope="col" className="py-2 pr-2 text-right font-semibold">Qty per unit</th>
                <th scope="col" className="py-2 pr-2 text-right font-semibold">Scrap</th>
                <th scope="col" className="py-2 pr-2 text-right font-semibold">Qty for build</th>
                <th scope="col" className="py-2 pr-2 text-right font-semibold">Unit cost</th>
                <th scope="col" className="py-2 text-right font-semibold">Extended</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {result.lines.map((line, index) => (
                <tr key={lines[index]?.key ?? index}>
                  <td className="py-2 pr-2 font-mono">{line.sku}</td>
                  <td className="py-2 pr-2">{line.description}</td>
                  <td className="py-2 pr-2 text-right tabular-nums">{lines[index]?.quantityPer} {line.unit}</td>
                  <td className="py-2 pr-2 text-right tabular-nums">{lines[index]?.scrapPct ? `${lines[index].scrapPct}%` : ''}</td>
                  <td className="py-2 pr-2 text-right tabular-nums">{qty(line.requiredForBuild)}</td>
                  <td className="py-2 pr-2 text-right tabular-nums">{lines[index]?.unitCost === '' ? '' : money(Number(lines[index]?.unitCost) || 0)}</td>
                  <td className="py-2 text-right tabular-nums">{money(line.extendedCost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="ml-auto mt-4 grid w-64 grid-cols-2 gap-y-1 text-xs">
            <dt>Materials per unit</dt><dd className="text-right">{money(result.materialCostPerUnit)}</dd>
            <dt>Labor and overhead</dt><dd className="text-right">{money(result.laborOverheadPerUnit)}</dd>
            <dt className="font-semibold">Cost per unit</dt><dd className="text-right font-semibold">{money(result.totalCostPerUnit)}</dd>
            <dt className="border-t border-slate-300 pt-1 text-sm font-bold">Build total</dt><dd className="border-t border-slate-300 pt-1 text-right text-sm font-bold">{money(result.totalCostForBuild)}</dd>
          </dl>
          <p className="mt-6 text-[11px] text-slate-500">Qty for build = qty per unit × (1 + scrap %) × units to build.</p>
        </div>
      </div>
    </div>
  );
}

export function BillOfMaterialsTemplatePage() {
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
                <Boxes className="h-4 w-4" aria-hidden="true" /> Free template, no sign-up
              </div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Free bill of materials template
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">Excel, Google Sheets and PDF</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                List each component, its quantity, unit cost and scrap. Get the cost per finished unit, the materials a production run needs, and what you are short. Print it, or download the Excel BOM template with the formulas built in.
              </p>
              <div className="mt-8 flex justify-center">
                <a href={BOM_TEMPLATE_XLSX} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-6 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.14]">
                  <Download className="h-4 w-4" aria-hidden="true" /> Download the Excel template (.xlsx)
                </a>
              </div>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28 print:p-0">
            <div className="mx-auto max-w-[1180px]"><BomBuilder /></div>
          </section>

          <ToolNextStep text="Keeping BOMs in a spreadsheet? Spark Inventory uses them to plan builds, consume components and reorder parts before they run out." />

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24 print:hidden">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">What goes on a BOM</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">The fields every bill of materials needs</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">A bill of materials is the recipe for one finished unit. Get it right and the same list costs the product, tells purchasing what to buy, and takes the right parts out of stock when you build. The template above carries every one of these fields.</p>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Qty incl. scrap = qty per unit × (1 + scrap %)<br />Qty for build = qty incl. scrap × units to build<br />Material cost per unit = Σ qty incl. scrap × unit cost<br />Units you can build = on hand ÷ qty incl. scrap, for the scarcest part</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Selling components as a set rather than making something new? See <Link to="/kitting-inventory/" className={link}>kitting inventory</Link>. Buying the materials? Use the free <Link to="/purchase-order-template/" className={link}>purchase order template</Link>, and the <Link to="/landed-cost-calculator/" className={link}>landed cost calculator</Link> for imported parts.</p>
              </ScrollReveal>
              <ScrollReveal>
                <ol className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {bomFields.map((field, index) => (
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the spreadsheet</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Plan materials from the BOM, not by hand</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A spreadsheet BOM tells you what one unit takes. Knowing what to buy for every order on the schedule takes live stock and open purchase orders too. <Link to="/features/manufacturing/" className={link}>Spark Inventory manufacturing</Link> works it out from the BOM.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Bill of materials FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Bill of materials template questions</h2>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {bomFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24 print:hidden">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $150K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Know what to make and what to buy</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into live reorder recommendations and draft purchase orders. Manufacturing orders and material planning from your BOMs are included on every plan.</p>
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
