import { useState } from 'react';
import { ArrowRight, Award, CircleCheck, Clock, Contact, Download, PackageSearch, Plus, Sparkles, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { defaultWeights, scoreVendors, vendorFaqs } from '../content/vendorScorecard';

export const VENDOR_LIST_TEMPLATE_XLSX = '/templates/vendor-list-template.xlsx';

// Every card describes behavior already shipped in the Spark monorepo
// (SupplierMcpTools: vendors with contact, email, phone and default lead time;
// measured lead time mean and on-time % from completed POs in the last 12
// months; per-item vendor terms with minimum order quantity and unit cost).
const sparkCards = [
  { Icon: Contact, title: 'One vendor list', body: 'Each vendor\'s contact, email, phone and default lead time in one place, used by the reorder engine.' },
  { Icon: Clock, title: 'Measured, not remembered', body: 'Actual lead time and on-time rate against the promised date, from each vendor\'s completed purchase orders over the last 12 months.' },
  { Icon: PackageSearch, title: 'Terms per item', body: 'Record each vendor\'s minimum order quantity and unit cost for every item they supply.' },
];

interface DraftVendor { key: number; name: string; onTime: string; quality: string; lead: string; price: string }

// Example vendors only. The page says so next to the form.
const exampleVendors: DraftVendor[] = [
  { key: 1, name: 'North Supply Co.', onTime: '96', quality: '99', lead: '14', price: '4.20' },
  { key: 2, name: 'Bay Traders', onTime: '82', quality: '97', lead: '7', price: '3.90' },
  { key: 3, name: 'Summit Packaging', onTime: '91', quality: '94', lead: '10', price: '4.05' },
];
const inputClass = 'w-full rounded-lg border border-white/[0.1] bg-[#06080d] px-3 py-2 text-sm text-white outline-none focus:border-cyan-300/50';
const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const num = (value: string) => (value === '' ? Number.NaN : Number(value));

function VendorScorecard() {
  const [vendors, setVendors] = useState<DraftVendor[]>(exampleVendors);
  const [nextKey, setNextKey] = useState(4);
  const setVendor = (key: number, name: keyof Omit<DraftVendor, 'key'>, value: string) => setVendors((current) => current.map((v) => (v.key === key ? { ...v, [name]: value } : v)));
  const scores = scoreVendors(vendors.map((v) => ({ name: v.name, onTimePct: num(v.onTime), qualityPct: num(v.quality), leadTimeDays: num(v.lead), unitPrice: num(v.price) })));

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Vendors, same item</p>
        <div className="mt-3 space-y-3">
          {vendors.map((v, index) => (
            <fieldset key={v.key} className="grid grid-cols-2 gap-2 rounded-xl border border-white/[0.06] p-3 sm:grid-cols-[1.4fr_0.6fr_0.6fr_0.6fr_0.6fr_auto]">
              <legend className="sr-only">Vendor {index + 1}</legend>
              <label className="col-span-2 block sm:col-span-1"><span className="text-[11px] text-white/45">Vendor</span><input aria-label={`Vendor ${index + 1} name`} value={v.name} onChange={(e) => setVendor(v.key, 'name', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
              <label className="block"><span className="text-[11px] text-white/45">On-time %</span><input aria-label={`Vendor ${index + 1} on-time %`} type="number" min={0} max={100} inputMode="decimal" value={v.onTime} onChange={(e) => setVendor(v.key, 'onTime', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
              <label className="block"><span className="text-[11px] text-white/45">Quality %</span><input aria-label={`Vendor ${index + 1} quality %`} type="number" min={0} max={100} inputMode="decimal" value={v.quality} onChange={(e) => setVendor(v.key, 'quality', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
              <label className="block"><span className="text-[11px] text-white/45">Lead (days)</span><input aria-label={`Vendor ${index + 1} lead time`} type="number" min={1} inputMode="decimal" value={v.lead} onChange={(e) => setVendor(v.key, 'lead', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
              <label className="block"><span className="text-[11px] text-white/45">Unit $</span><input aria-label={`Vendor ${index + 1} unit price`} type="number" min={0} step="0.01" inputMode="decimal" value={v.price} onChange={(e) => setVendor(v.key, 'price', e.target.value)} className={`mt-1 ${inputClass}`} /></label>
              <button type="button" onClick={() => setVendors((c) => c.filter((x) => x.key !== v.key))} aria-label={`Remove vendor ${index + 1}`} className="flex h-9 w-9 items-center justify-center self-end justify-self-end rounded-lg border border-white/[0.1] text-white/50 hover:text-white"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
            </fieldset>
          ))}
          <button type="button" onClick={() => { setVendors((c) => [...c, { key: nextKey, name: '', onTime: '', quality: '', lead: '', price: '' }]); setNextKey((k) => k + 1); }} className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 px-4 py-2 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/[0.08]"><Plus className="h-4 w-4" aria-hidden="true" /> Add vendor</button>
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The vendors and figures are example values, not Spark data. Weights: on-time {defaultWeights.onTime}, quality {defaultWeights.quality}, lead time {defaultWeights.leadTime}, price {defaultWeights.price}. Change them in the Excel template.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        {scores ? (
          <>
            <ol className="space-y-3">
              {[...scores].sort((a, b) => a.rank - b.rank).map((s) => (
                <li key={`${s.name}-${s.rank}-${s.total}`} className={`rounded-2xl border p-4 ${s.rank === 1 ? 'border-cyan-300/25 bg-cyan-300/[0.06]' : 'border-white/[0.08] bg-[#090d15]'}`}>
                  <div className="flex items-baseline justify-between gap-3"><p className="font-semibold">#{s.rank} {s.name || 'Unnamed vendor'}</p><p className="text-2xl font-bold">{s.total}</p></div>
                  <p className="mt-1 text-xs text-white/55">On-time {s.onTimePct} · Quality {s.qualityPct} · Lead time {s.leadTimeScore} · Price {s.priceScore}</p>
                </li>
              ))}
            </ol>
            <a href={VENDOR_LIST_TEMPLATE_XLSX} download className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-5 text-sm font-semibold"><Download className="h-4 w-4" aria-hidden="true" /> Download the Excel template</a>
          </>
        ) : (
          <div className="rounded-3xl border border-amber-300/20 bg-amber-300/[0.05] p-6 text-sm leading-6 text-amber-100">Give every vendor an on-time and quality % from 0 to 100, and a lead time and unit price above 0.</div>
        )}
      </div>
    </div>
  );
}

export function VendorListTemplatePage() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <article>
          <header className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32">
            <div className="absolute inset-0 dot-grid opacity-25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_50%_-5%,rgba(6,182,212,0.15),transparent_65%)]" />
            <ScrollReveal className="relative z-10 mx-auto max-w-[960px] text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs text-cyan-200"><Award className="h-4 w-4" aria-hidden="true" /> Free template</div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Vendor list template
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">with a vendor scorecard</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">Keep every supplier's contacts, terms, lead time and minimum order in one list, and score them on on-time delivery, quality, lead time and price. Try the scorecard below or download the Excel template with both.</p>
              <div className="mt-8 flex justify-center"><a href={VENDOR_LIST_TEMPLATE_XLSX} download className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-6 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.14]"><Download className="h-4 w-4" aria-hidden="true" /> Download the Excel template (.xlsx)</a></div>
            </ScrollReveal>
          </header>



          <section className="px-6 pb-20 md:px-8 lg:pb-28"><div className="mx-auto max-w-[1120px]"><VendorScorecard /></div></section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">How the score works</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Vendor scorecard formula</h2>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Score = (on-time × 35 + quality × 30<br />+ lead time score × 20 + price score × 15) ÷ 100<br /><br />Lead time score = best lead time ÷ theirs × 100<br />Price score = lowest price ÷ theirs × 100</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Measure on-time against the date the vendor promised. A vendor's real lead time also feeds your <Link to="/reorder-point-calculator/" className={link}>reorder point</Link>; to measure it, use the <Link to="/lead-time-calculator/" className={link}>lead time calculator</Link>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Example (illustrative)</p>
                  <ul className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">North Supply.</span> 96% on time and 99% quality, but a 14-day lead time scores 50 against Bay Traders at 7 days.</li>
                    <li><span className="font-semibold text-white">Bay Traders.</span> Only 82% on time, but the shortest lead time and lowest price, so it scores 92.8.</li>
                    <li><span className="font-semibold text-white">The call.</span> Bay wins on these weights. Raise the on-time weight and North moves up, which is why the weights belong to you.</li>
                  </ul>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the spreadsheet</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Scores from real purchase orders</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">A scorecard is only as good as the numbers typed into it. <Link to="/features/purchasing/" className={link}>Spark Inventory purchasing</Link> measures them from your orders.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={60} className="mt-10 grid gap-4 md:grid-cols-3">
                {sparkCards.map(({ Icon, title, body }, index) => (
                  <RevealItem key={title} index={index}><article className="h-full rounded-3xl border border-violet-300/15 bg-violet-300/[0.03] p-6"><Icon className="h-5 w-5 text-violet-300" aria-hidden="true" /><h3 className="mt-6 text-lg font-semibold">{title}</h3><p className="mt-3 text-sm leading-6 text-[#8b95a8]">{body}</p></article></RevealItem>
                ))}
              </ScrollReveal>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.65fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Vendor list FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Vendor list and scorecard questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Ordering from them? Use the <Link to="/purchase-order-template/" className={link}>purchase order template</Link>. More tools on the <Link to="/tools/" className={link}>free tools page</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {vendorFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $150K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Buy from vendors who deliver</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into monthly reorder recommendations, with lead times and on-time rates measured, not guessed.</p>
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
      <AgencyFooter />
    </div>
  );
}
