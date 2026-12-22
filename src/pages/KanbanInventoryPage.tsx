import { useId, useState } from 'react';
import { ArrowRight, CircleCheck, ClipboardList, FileCheck2, Layers3, Sparkles, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculateKanban, kanbanFaqs } from '../content/kanban';

// Every card describes behavior already shipped in the Spark monorepo
// (InventoryMcpTools.SetInventoryPolicy: reorder point and restock quantity per
// item per warehouse, pinned or computed; get_reorder_recommendations returns
// the Reorder Decision Board with supplier and lead-time evidence;
// create_purchase_orders_from_recommendations makes draft POs). Keep it so.
const sparkCards = [
  { Icon: Target, title: 'A reorder point per item', body: 'Each item has a reorder point and restock quantity for each warehouse: the second bin and the container size, without the bins.' },
  { Icon: ClipboardList, title: 'Recommendations, not cards', body: 'Reorder recommendations list what has reached its reorder point, with the supplier and lead time behind each one.' },
  { Icon: FileCheck2, title: 'Draft purchase orders', body: 'Turn recommendations into draft purchase orders and review them before anything goes to a supplier.' },
];

const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const num = (value: string) => (value === '' ? Number.NaN : Number(value));

function KanbanCalculator() {
  const id = useId();
  const [demand, setDemand] = useState('40');
  const [lead, setLead] = useState('5');
  const [safety, setSafety] = useState('20');
  const [container, setContainer] = useState('50');
  const r = calculateKanban({ dailyDemand: num(demand), leadTimeDays: num(lead), safetyPct: num(safety), containerQty: num(container) });
  const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 1 });

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <NumberField id={`${id}-d`} label="Demand per day" hint="Average units used or sold" value={demand} onChange={setDemand} suffix="units" />
          <NumberField id={`${id}-l`} label="Replenishment lead time" hint="From signal to refilled container" value={lead} onChange={setLead} suffix="days" />
          <NumberField id={`${id}-s`} label="Safety factor" hint="Extra cover for swings, often 10 to 30%" value={safety} onChange={setSafety} suffix="%" />
          <NumberField id={`${id}-c`} label="Container quantity" hint="Units per bin or kanban container" value={container} onChange={setContainer} suffix="units" />
        </div>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The numbers filled in are example values, not Spark data. Replace them with your own part.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        {r ? (
          <>
            <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Kanban cards</p>
              <p className="mt-2 text-4xl font-bold">{r.cards}</p>
              <p className="mt-2 text-sm text-white/60">{fmt(r.withSafety)} units needed over the lead time with safety, in containers of {container}. Up to {r.maxStock.toLocaleString('en-US')} units in the loop.</p>
            </div>
            <div className="rounded-3xl border border-violet-300/20 bg-violet-300/[0.04] p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-violet-300">Two-bin system</p>
              <p className="mt-2 text-2xl font-bold">{r.binSize.toLocaleString('en-US')} units per bin</p>
              <p className="mt-2 text-sm text-white/60">Reorder when the first bin empties. The second lasts about {fmt(r.binDays)} days, against a {lead}-day lead time.</p>
            </div>
          </>
        ) : (
          <div className="rounded-3xl border border-amber-300/20 bg-amber-300/[0.05] p-6 text-sm leading-6 text-amber-100">Enter a demand, lead time and container quantity above 0, and a safety factor of 0 or more.</div>
        )}
      </div>
    </div>
  );
}

export function KanbanInventoryPage() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <article>
          <header className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32">
            <div className="absolute inset-0 dot-grid opacity-25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_50%_-5%,rgba(6,182,212,0.15),transparent_65%)]" />
            <ScrollReveal className="relative z-10 mx-auto max-w-[960px] text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs text-cyan-200"><Layers3 className="h-4 w-4" aria-hidden="true" /> Guide and calculator</div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                Kanban inventory system
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">and the two-bin method</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">Kanban replenishes stock only when it is used: an empty container sends its card back as the reorder signal. Work out how many kanban cards a part needs, or how big each bin should be in a two-bin system.</p>
            </ScrollReveal>
          </header>



          <section className="px-6 pb-20 md:px-8 lg:pb-28"><div className="mx-auto max-w-[1120px]"><KanbanCalculator /></div></section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">The formula</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">How many kanban cards?</h2>
                <p className="mt-6 rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5 font-mono text-sm leading-7 text-cyan-100">Cards = demand per day × lead time × (1 + safety) ÷ container qty<br />Round up<br /><br />Two-bin: bin size = demand per day × lead time × (1 + safety)</p>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">A two-bin system is a <Link to="/reorder-point-calculator/" className={link}>reorder point</Link> you can see: the second bin is the reorder point. To size the safety part properly, use the <Link to="/safety-stock-calculator/" className={link}>safety stock calculator</Link>; for lead times, the <Link to="/lead-time-calculator/" className={link}>lead time calculator</Link>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Example (illustrative)</p>
                  <ul className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">Demand over lead time.</span> 40 a day × 5 days = 200 units.</li>
                    <li><span className="font-semibold text-white">Add safety.</span> 200 × 1.2 = 240 units.</li>
                    <li><span className="font-semibold text-white">Cards.</span> 240 ÷ 50 per container = 4.8, rounded up to 5 cards. In a two-bin system each bin holds 240.</li>
                  </ul>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Past the cards</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Kanban without the card wall</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">Cards work on a shop floor. Across many items, suppliers and warehouses, <Link to="/features/purchasing/" className={link}>Spark Inventory purchasing</Link> keeps the same pull signal digitally.</p>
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
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Kanban FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Kanban and two-bin questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Labeling the bins? Try the <Link to="/bin-location/" className={link}>bin location generator</Link>. More tools on the <Link to="/tools/" className={link}>free tools page</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {kanbanFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free under $150K revenue</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Reorder on a real signal</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into monthly reorder recommendations, so stock is refilled when it is used, not when someone notices.</p>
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
