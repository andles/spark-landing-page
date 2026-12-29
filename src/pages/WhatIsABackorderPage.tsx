import { useId, useState } from 'react';
import { ArrowRight, BellRing, CalendarClock, CircleCheck, Clock, Mail, ShoppingCart, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import NumberField from '../agency/CalculatorNumberField';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { addDays, backorderFaqs, estimateBackorder } from '../content/backorder';

// Every card describes behavior already shipped in the Spark monorepo
// (BackorderAlertService signals per backordered sales order line;
// SalesOrderService.CreateBackorder adds backordered quantities to a PO for
// each item's default supplier; ProposedBackorderEmailService drafts a
// customer email that is sent only on approval, never for Amazon orders;
// SupplierBackorderDateEstimator dates undated supplier backorders from lead
// time). Keep it that way when editing.
const sparkCards = [
  { Icon: BellRing, title: 'Backordered lines flagged', body: 'Sales order lines waiting on stock show up as alerts, so nobody has to spot them in a list.' },
  { Icon: ShoppingCart, title: 'Onto a purchase order', body: 'Add the backordered quantities to a purchase order for each item\'s default supplier in one step.' },
  { Icon: Mail, title: 'Customer email, your approval', body: 'Spark drafts the email telling the customer their item is on backorder, and sends it only when you approve.' },
  { Icon: CalendarClock, title: 'Supplier backorders dated', body: 'When a supplier ships part of an order with no date for the rest, Spark estimates it from that supplier\'s lead time.' },
];

const link = 'font-semibold text-cyan-300 underline underline-offset-4 hover:text-white';
const num = (value: string) => (value === '' ? Number.NaN : Number(value));
const units = (value: number) => `${value.toLocaleString('en-US')} unit${value === 1 ? '' : 's'}`;

function BackorderEstimator() {
  const id = useId();
  // Example values only. The page says so next to the inputs.
  const [ordered, setOrdered] = useState('50');
  const [available, setAvailable] = useState('20');
  const [onOrder, setOnOrder] = useState('0');
  const [leadTime, setLeadTime] = useState('21');
  const [sincePo, setSincePo] = useState('0');
  const [handling, setHandling] = useState('2');
  const [orderDate, setOrderDate] = useState('');
  const r = estimateBackorder({ ordered: num(ordered), available: num(available), onOrder: num(onOrder), leadTimeDays: num(leadTime), daysSincePoPlaced: num(sincePo), handlingDays: num(handling) });
  const shipDate = r && orderDate ? addDays(orderDate, r.daysUntilShip) : null;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <div className="min-w-0 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Backorder estimator</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <NumberField id={`${id}-ord`} label="Units the customer ordered" value={ordered} onChange={setOrdered} suffix="units" />
          <NumberField id={`${id}-avl`} label="Units free to ship today" value={available} onChange={setAvailable} suffix="units" />
          <NumberField id={`${id}-po`} label="Units already on order" value={onOrder} onChange={setOnOrder} suffix="units" />
          <NumberField id={`${id}-since`} label="Days since that PO was placed" value={sincePo} onChange={setSincePo} suffix="days" />
          <NumberField id={`${id}-lt`} label="Supplier lead time" value={leadTime} onChange={setLeadTime} suffix="days" />
          <NumberField id={`${id}-hand`} label="Days to receive and ship" value={handling} onChange={setHandling} suffix="days" />
        </div>
        <label htmlFor={`${id}-date`} className="mt-5 block"><span className="text-sm font-medium text-white/80">Today's date (optional, for a ship date)</span><input id={`${id}-date`} type="date" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} className="mt-2 w-full rounded-xl border border-white/[0.1] bg-[#06080d] px-4 py-3 text-base text-white outline-none focus:border-cyan-300/50" /></label>
        <p className="mt-6 text-xs leading-5 text-amber-100/60">The starting numbers are example values, not Spark data. Replace them with your own.</p>
      </div>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start" aria-live="polite">
        {r ? (
          <>
            <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">{r.backordered > 0 ? 'On backorder' : 'No backorder'}</p>
              <p className="mt-2 text-4xl font-bold">{units(r.backordered)}</p>
              <p className="mt-2 text-sm text-white/60">Ship {units(r.shipNow)} today{r.backordered > 0 ? ' and the rest when stock arrives.' : '.'}</p>
            </div>
            {r.backordered > 0 && (
              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-4"><dt className="text-xs text-white/45">Backorder ships in about</dt><dd className="mt-1 text-xl font-semibold">{r.daysUntilShip} days</dd>{shipDate && <dd className="mt-1 text-xs text-white/50">around {shipDate}</dd>}</div>
                <div className="rounded-2xl border border-white/[0.08] bg-[#090d15] p-4"><dt className="text-xs text-white/45">Still to order</dt><dd className="mt-1 text-xl font-semibold">{units(r.toOrder)}</dd><dd className="mt-1 text-xs text-white/50">{r.coveredByOpenPo ? 'The open purchase order covers it.' : 'Order these from the supplier today.'}</dd></div>
              </dl>
            )}
            {r.backordered > 0 && <p className="text-xs leading-5 text-white/45">If any units still need ordering, the estimate waits a full lead time from today. If the open purchase order covers the backorder, it waits only for what is left of that order's lead time.</p>}
          </>
        ) : (
          <div className="rounded-3xl border border-amber-300/20 bg-amber-300/[0.05] p-6 text-sm leading-6 text-amber-100">Enter units ordered above zero, and zero or more for everything else.</div>
        )}
      </div>
    </div>
  );
}

export function WhatIsABackorderPage() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <article>
          <header className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32">
            <div className="absolute inset-0 dot-grid opacity-25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_50%_-5%,rgba(6,182,212,0.15),transparent_65%)]" />
            <ScrollReveal className="relative z-10 mx-auto max-w-[960px] text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs text-cyan-200"><Clock className="h-4 w-4" aria-hidden="true" /> Guide and estimator</div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                What is a backorder?
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">meaning, timing and how to manage them</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">A backorder is an order for an item that is out of stock right now but will ship when new stock arrives. Use the estimator below to see how much of an order goes on backorder and when it can ship.</p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-28"><div className="mx-auto max-w-[1120px]"><BackorderEstimator /></div></section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Backorder meaning</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">What backordered means, for shoppers and sellers</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">For a shopper, backordered means the order is accepted and will ship when the seller restocks. For the seller, it is a promise that depends on a supplier, so the date is only as good as the supplier's <Link to="/lead-time-calculator/" className={link}>lead time</Link>.</p>
              </ScrollReveal>
              <ScrollReveal>
                <div className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">Example (illustrative numbers)</p>
                  <ol className="mt-5 space-y-4 text-sm leading-7 text-white/75">
                    <li><span className="font-semibold text-white">The order.</span> A customer orders 50 units. You have 20 free to ship.</li>
                    <li><span className="font-semibold text-white">The split.</span> 20 ship today. 30 go on backorder.</li>
                    <li><span className="font-semibold text-white">The restock.</span> Nothing is on order, so you order 30 today. The supplier takes 21 days, and receiving and shipping take 2 more.</li>
                    <li><span className="font-semibold text-white">The promise.</span> Tell the customer about 23 days, and set a <Link to="/reorder-point-calculator/" className={link}>reorder point</Link> so it happens less often.</li>
                  </ol>
                </div>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <ScrollReveal className="max-w-3xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-violet-300">Managing backorders</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Backorders without the spreadsheet</h2>
                <p className="mt-4 text-sm leading-7 text-[#8b95a8]">Backorders go wrong when nobody notices them, nobody reorders, or nobody tells the customer. <Link to="/features/sales/" className={link}>Spark Inventory sales orders</Link> cover all three.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={60} className="mt-10 grid gap-4 md:grid-cols-2">
                {sparkCards.map(({ Icon, title, body }, index) => (
                  <RevealItem key={title} index={index}><article className="h-full rounded-3xl border border-violet-300/15 bg-violet-300/[0.03] p-6"><Icon className="h-5 w-5 text-violet-300" aria-hidden="true" /><h3 className="mt-6 text-lg font-semibold">{title}</h3><p className="mt-3 text-sm leading-6 text-[#8b95a8]">{body}</p></article></RevealItem>
                ))}
              </ScrollReveal>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.65fr_1fr] lg:gap-20">
              <ScrollReveal>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Backorder FAQ</p>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Backorder questions</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Measuring how often it happens? Use the <Link to="/fill-rate-calculator/" className={link}>fill rate calculator</Link>. More tools on the <Link to="/tools/" className={link}>free tools page</Link>.</p>
              </ScrollReveal>
              <ScrollReveal staggerChildren={55} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {backorderFaqs.map((faq, index) => <RevealItem key={faq.question} index={index}><details className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary><p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p></details></RevealItem>)}
              </ScrollReveal>
            </div>
          </section>

          <footer className="px-6 py-20 text-center md:px-8 lg:py-24">
            <ScrollReveal className="mx-auto max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Free for one user</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">Reorder before customers have to wait</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc]">Connect your sales history and Demand ESP forecasts every SKU and turns it into monthly reorder recommendations, so fewer orders end up waiting on stock.</p>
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
      <AgencyFooter />
    </div>
  );
}
