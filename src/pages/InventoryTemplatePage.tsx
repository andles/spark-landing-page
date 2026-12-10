import { ArrowRight, CircleCheck, ClipboardList, Download, FileSpreadsheet, LineChart, RefreshCw, Sparkles, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import {
  INVENTORY_TEMPLATE_CSV,
  INVENTORY_TEMPLATE_XLSX,
  inventoryTemplateColumns,
  inventoryTemplateFaqs,
  inventoryTemplatePreview,
  needsReorder,
} from '../content/inventoryTemplate';

const sheets = [
  { Icon: FileSpreadsheet, title: 'Inventory list', body: 'One row per SKU with location, quantity, cost, supplier and lead time. Stock value and a REORDER flag calculate themselves, and rows at or below the reorder point turn red.' },
  { Icon: ClipboardList, title: 'Count sheet', body: 'Expected against counted quantity for each SKU and bin, with the variance in units, percent and dollars, so you know which miscounts matter.' },
  { Icon: CircleCheck, title: 'How to use', body: 'What each column means, how to set a reorder point, and how to open the file in Google Sheets.' },
];

// Every card describes behavior already shipped in the Spark monorepo (AI
// spreadsheet import with column mapping, channel sync, Demand ESP forecasts,
// reorder recommendations); keep it that way when editing.
const sparkCards = [
  { Icon: Upload, title: 'Import this spreadsheet', body: 'Upload the file when you set up Spark. The import maps your columns to Spark’s fields and shows what it will create before anything is saved.' },
  { Icon: RefreshCw, title: 'Stock that updates itself', body: 'Connect Shopify, Amazon, QuickBooks and other channels, and quantities update from real orders and receipts instead of typing.' },
  { Icon: LineChart, title: 'A forecast for every SKU', body: 'Demand ESP forecasts each item from its sales history, with seasonality, so the reorder point moves with demand instead of staying a fixed number.' },
  { Icon: Sparkles, title: 'What to reorder, worked out', body: 'Reorder recommendations net the forecast against stock on hand and on order and the supplier’s lead time. Free under $250K annual revenue.' },
];

const money = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';

function DownloadButtons({ centered = false }: { centered?: boolean }) {
  return (
    <div className={`flex flex-col gap-3 sm:flex-row ${centered ? 'justify-center' : ''}`}>
      <a href={INVENTORY_TEMPLATE_XLSX} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-6 text-sm font-semibold">
        <Download className="h-4 w-4" aria-hidden="true" /> Download Excel template (.xlsx)
      </a>
      <a href={INVENTORY_TEMPLATE_CSV} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 text-sm font-semibold hover:bg-white/[0.08]">
        <Download className="h-4 w-4" aria-hidden="true" /> Download CSV
      </a>
    </div>
  );
}

export function InventoryTemplatePage() {
  const total = inventoryTemplatePreview.reduce((sum, row) => sum + row.onHand * row.unitCost, 0);
  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <article>
          <header className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32">
            <div className="absolute inset-0 dot-grid opacity-25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_50%_-5%,rgba(6,182,212,0.15),transparent_65%)]" />
            <ScrollReveal className="relative z-10 mx-auto max-w-[960px] text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs text-cyan-200">
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" /> Free template, no sign-up
              </div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Free inventory template
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">for Excel and Google Sheets</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                An inventory list with stock value and reorder alerts built in, plus a stock count sheet. Download it, type in your items, and see at a glance what needs ordering.
              </p>
              <div className="mt-8"><DownloadButtons centered /></div>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-24">
            <div className="mx-auto max-w-[1120px]">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Preview of the Inventory list sheet (example rows)</p>
              <div className="mt-3 overflow-x-auto rounded-2xl bg-white text-slate-800 shadow-xl">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="bg-slate-800 text-xs uppercase tracking-wide text-white">
                    <tr>{['SKU', 'Item name', 'Qty on hand', 'Unit cost', 'Stock value', 'Reorder point', 'Reorder?'].map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {inventoryTemplatePreview.map((row) => {
                      const reorder = needsReorder(row.onHand, row.reorderPoint);
                      return (
                        <tr key={row.sku} className={reorder ? 'bg-red-50' : undefined}>
                          <td className="whitespace-nowrap px-4 py-3 font-mono">{row.sku}</td>
                          <td className="px-4 py-3">{row.name}</td>
                          <td className="px-4 py-3">{row.onHand}</td>
                          <td className="px-4 py-3">{money(row.unitCost)}</td>
                          <td className="px-4 py-3">{money(row.onHand * row.unitCost)}</td>
                          <td className="px-4 py-3">{row.reorderPoint}</td>
                          <td className={`px-4 py-3 font-semibold ${reorder ? 'text-red-700' : 'text-emerald-700'}`}>{reorder ? 'REORDER' : 'OK'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot><tr className="border-t border-slate-300 font-semibold"><td className="px-4 py-3" colSpan={4}>Total value</td><td className="px-4 py-3">{money(total)}</td><td colSpan={2} /></tr></tfoot>
                </table>
              </div>
              <ScrollReveal staggerChildren={60} className="mt-10 grid gap-4 md:grid-cols-3">
                {sheets.map(({ Icon, title, body }, index) => (
                  <RevealItem key={title} index={index}>
                    <article className="h-full rounded-3xl border border-white/[0.08] bg-[#090d15] p-6">
                      <Icon className="h-5 w-5 text-cyan-300" aria-hidden="true" />
                      <h2 className="mt-5 text-lg font-semibold">{title}</h2>
                      <p className="mt-3 text-sm leading-6 text-[#8b95a8]">{body}</p>
                    </article>
                  </RevealItem>
                ))}
              </ScrollReveal>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Column by column</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How to fill in the inventory spreadsheet</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Start with one row per item you stock. Fill in the quantities from a full count, then keep them current: every delivery, sale, return and write-off changes the quantity on hand.</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">The reorder point is the column most people guess. Work it out with the <Link to="/reorder-point-calculator/" className={link}>reorder point calculator</Link> and the <Link to="/safety-stock-calculator/" className={link}>safety stock calculator</Link>, and use the Count sheet to <a href="/blog/inventory-accuracy/" className={link}>keep your numbers accurate</a>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <dl className="divide-y divide-white/[0.07] rounded-3xl border border-white/[0.08] bg-[#090d15]">
                  {inventoryTemplateColumns.map((col) => (
                    <div key={col.name} className="p-5">
                      <dt className="text-sm font-semibold">{col.name}</dt>
                      <dd className="mt-1 text-sm leading-6 text-[#8b95a8]">{col.why}</dd>
                    </div>
                  ))}
                </dl>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">When the spreadsheet gets too big</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Take this spreadsheet straight into Spark</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A spreadsheet only knows what someone typed in, and a fixed reorder point does not change when demand does. Read <a href="/blog/when-spreadsheet-inventory-forecasting-breaks/" className={link}>when spreadsheet inventory forecasting breaks</a>, or move the same file into <Link to="/features/inventory/" className={link}>Spark Inventory</Link>.</p>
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

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.65fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Inventory template FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Inventory spreadsheet questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Ordering from suppliers too? Use the free <Link to="/purchase-order-template/" className={link}>purchase order template</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {inventoryTemplateFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $250K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Upload your spreadsheet and see what to reorder</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Import your items, connect your sales history, and Demand ESP forecasts every SKU and turns it into live reorder recommendations and draft purchase orders.</p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <a href="https://app.sparkinventory.com/sign-up" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-7 text-sm font-semibold">Start Free <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
                <a href={INVENTORY_TEMPLATE_XLSX} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-7 text-sm font-semibold hover:bg-white/[0.08]"><Download className="h-4 w-4" aria-hidden="true" /> Get the template</a>
              </div>
            </ScrollReveal>
          </footer>
        </article>
      </main>
      <AgencyFooter />
    </div>
  );
}
