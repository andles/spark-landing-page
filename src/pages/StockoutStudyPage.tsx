import { ArrowRight, Clock, Database, EyeOff, FileText, Quote, ShoppingCart, TrendingDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import {
  corrections, dataset, headline, hiddenByMonth, stockoutByHour, stockoutStudyFaqs, studyCitation,
} from '../content/stockoutStudy';

const fmt = (n: number) => n.toLocaleString('en-US');
const monthLabel = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' });
};

const findings = [
  { Icon: EyeOff, value: `${Math.round(headline.hiddenDemandLow)}–${Math.round(headline.hiddenDemandHigh)}%`, label: 'of demand hidden by stockouts', body: 'Customers who wanted an item that had run out never show up in the sales history.' },
  { Icon: Clock, value: `${headline.tradingHoursOut}%`, label: 'of trading hours out of stock', body: `Across ${fmt(dataset.series)} store-product pairs, two years of hourly stock records.` },
  { Icon: TrendingDown, value: `${headline.stockoutHoursOnSellingDays}%`, label: 'of stockout hours on days with a sale', body: 'Most stockouts start after the first sale, so a zero-sales check never sees them.' },
  { Icon: ShoppingCart, value: `${headline.monthsWithStockout}%`, label: 'of month-long windows had a stockout', body: `${fmt(dataset.monthlyBlocks)} 30-day windows. A clean month is the rare exception.` },
];

const maxHour = Math.max(...stockoutByHour.map(([, v]) => v));
const maxMonth = Math.max(...hiddenByMonth.map(([, v]) => v));

export function StockoutStudyPage() {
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
                <FileText className="h-4 w-4" aria-hidden="true" /> Spark Inventory research · November 2026
              </div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">
                How much demand do
                <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">stockouts hide?</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                We analyzed {fmt(dataset.storeProductDays)} store-product days of hourly sales and stock data from {fmt(dataset.stores)} grocery stores. Stockouts hid about a fifth to a quarter of demand, and most of it never shows up as a day with zero sales.
              </p>
              <p className="mx-auto mt-4 max-w-2xl text-xs leading-6 text-[#a3adbd]">
                Data: {dataset.name} by {dataset.publisher} ({dataset.licence}), fresh grocery in China, June 2023 to July 2025.
              </p>
            </ScrollReveal>
          </header>

          <section aria-labelledby="findings" className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-16 md:px-8 lg:py-20">
            <div className="mx-auto max-w-[1120px]">
              <h2 id="findings" className="text-center font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Key findings</h2>
              <ScrollReveal staggerChildren={100} className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {findings.map(({ Icon, value, label, body }, i) => (
                  <RevealItem key={label} index={i} className="h-full">
                    <div className="h-full rounded-2xl border border-white/[0.10] bg-gradient-to-br from-white/[0.05] to-white/[0.02] p-6">
                      <Icon className="h-5 w-5 text-cyan-400" aria-hidden="true" />
                      <p className="mt-4 text-4xl font-bold tracking-tight">{value}</p>
                      <p className="mt-1 text-sm font-semibold text-violet-300">{label}</p>
                      <p className="mt-3 text-sm leading-6 text-[#b8bfcc]">{body}</p>
                    </div>
                  </RevealItem>
                ))}
              </ScrollReveal>
            </div>
          </section>

          <section aria-labelledby="blind-spot" className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.85fr_1fr] lg:gap-16">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">The blind spot</p>
                <h2 id="blind-spot" className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Shelves empty in the evening, after the day’s sales are booked</h2>
                <div className="mt-6 space-y-4 text-base leading-8 text-[#b8bfcc]">
                  <p>The most common way to find stockouts in sales data is to look for days with no sales. That catches almost nothing here. Stockouts were rare at opening and climbed through the day: {stockoutByHour[0][1]}% of the 06:00 hour, {stockoutByHour[stockoutByHour.length - 1][1]}% of the 21:00 hour.</p>
                  <p>So {headline.stockoutHoursOnSellingDays}% of out-of-stock hours fell on days that still recorded a sale, and {headline.stockoutDaysThatLookInStock}% of stockout days look like normal selling days to a day-level check. The sales that would have happened that evening are simply missing.</p>
                  <p>Stockouts were not confined to a few problem items: {headline.daysWithStockout}% of all store-product days had one, and {headline.productsOutOver20Pct}% of products were out of stock for more than a fifth of their trading hours.</p>
                </div>
              </div>
              <figure className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                <figcaption className="text-sm font-semibold">Share of products out of stock, by hour of day</figcaption>
                <div className="mt-6 flex h-56 items-end gap-1.5" role="img" aria-label={`Out-of-stock share rises from ${stockoutByHour[0][1]}% at 06:00 to ${stockoutByHour[stockoutByHour.length - 1][1]}% at 21:00`}>
                  {stockoutByHour.map(([h, v]) => (
                    <div key={h} className="flex flex-1 flex-col items-center justify-end gap-2 h-full">
                      <div className="w-full rounded-t bg-gradient-to-t from-cyan-500/70 to-violet-400/80" style={{ height: `${(v / maxHour) * 100}%` }} title={`${h}:00 ${v}%`} />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-between text-[11px] text-[#a3adbd]"><span>06:00</span><span>11:00</span><span>16:00</span><span>21:00</span></div>
                <p className="mt-4 text-xs leading-5 text-[#a3adbd]">Share of store-product days out of stock during each trading hour, {fmt(dataset.storeProductDays)} days.</p>
              </figure>
            </div>
          </section>

          <section aria-labelledby="season" className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Hidden demand</p>
              <h2 id="season" className="mt-5 max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">About a fifth to a quarter of demand, and close to a third in summer</h2>
              <p className="mt-6 max-w-3xl text-base leading-8 text-[#b8bfcc]">
                For every 30-day window we estimated what each product would have sold had it stayed in stock, using the hours it was on the shelf and how much each hour normally sells. Stockouts hid {headline.hiddenDemandLow}% to {headline.hiddenDemandHigh}% of that demand overall. The share swings with the season: about 30% in summer 2023, mid-20s in summer 2024, and around 15% in late autumn and winter.
              </p>
              <figure className="mt-10 rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
                <figcaption className="text-sm font-semibold">Demand hidden by stockouts, by month (hour-of-day estimate)</figcaption>
                <div className="mt-6 flex h-48 items-end gap-1" role="img" aria-label="Hidden demand by month, highest in summer and lowest in late autumn and winter">
                  {hiddenByMonth.map(([m, v]) => (
                    <div key={m} className="flex flex-1 h-full items-end">
                      <div className="w-full rounded-t bg-gradient-to-t from-violet-500/70 to-fuchsia-400/80" style={{ height: `${(v / maxMonth) * 100}%` }} title={`${monthLabel(m)}: ${v}%`} />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-between text-[11px] text-[#a3adbd]"><span>{monthLabel(hiddenByMonth[0][0])}</span><span>{monthLabel('2024-06')}</span><span>{monthLabel(hiddenByMonth[hiddenByMonth.length - 1][0])}</span></div>
                <p className="mt-4 text-xs leading-5 text-[#a3adbd]">Month of the window’s first day. Peak {maxMonth}% ({monthLabel('2023-07')}), low {Math.min(...hiddenByMonth.map(([, v]) => v))}% ({monthLabel('2023-12')}).</p>
              </figure>
            </div>
          </section>

          <section aria-labelledby="fixes" className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px]">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Putting it back</p>
              <h2 id="fixes" className="mt-5 max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">Day-level fixes recover almost none of it. Hour-level ones recover most.</h2>
              <p className="mt-6 max-w-3xl text-base leading-8 text-[#b8bfcc]">
                To test the corrections, we took 20,989 month-long windows where a product never ran out, removed about 20% of its sales in two realistic ways, and checked how much each correction put back. One test copied another product’s real stockout hours; the other made the product sell out once it reached its normal daily level.
              </p>
              <div className="mt-8 overflow-x-auto rounded-2xl border border-white/[0.08]">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="bg-white/[0.04] text-[#b8bfcc]">
                    <tr><th className="p-4 font-semibold">Correction</th><th className="p-4 font-semibold">How it works</th><th className="p-4 font-semibold">Real stockout pattern</th><th className="p-4 font-semibold">Sell-out</th></tr>
                  </thead>
                  <tbody>
                    {corrections.map((c) => (
                      <tr key={c.name} className="border-t border-white/[0.06]">
                        <td className="p-4 font-semibold text-white">{c.name}</td>
                        <td className="p-4 text-[#b8bfcc]">{c.how}</td>
                        <td className="p-4">{c.realPattern}%</td>
                        <td className="p-4">{c.sellOut}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs leading-5 text-[#a3adbd]">Share of the removed demand each correction recovered. Above 100% means it overshot. Both hour-level corrections fall short under sell-out, which is why we treat the {Math.round(headline.hiddenDemandLow)}–{Math.round(headline.hiddenDemandHigh)}% range as conservative.</p>
            </div>
          </section>

          <section aria-labelledby="what-to-do" className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">What it means for your forecast</p>
                <h2 id="what-to-do" className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Forecast demand, not just sales</h2>
                <ul className="mt-6 space-y-4 text-base leading-8 text-[#b8bfcc]">
                  <li><span className="font-semibold text-white">Keep a stock history.</span> You cannot correct for stockouts you never recorded. Daily on-hand counts are the minimum; time-stamped stock levels are better.</li>
                  <li><span className="font-semibold text-white">Don’t rely on zero-sales days.</span> Most stockouts start after the first sale of the day.</li>
                  <li><span className="font-semibold text-white">Expect the gap to move with the season.</span> Busy months hide the most demand, so an uncorrected forecast falls furthest behind exactly when it matters.</li>
                </ul>
              </div>
              <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/[0.05] p-6 sm:p-8">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">How Spark Inventory handles it</p>
                <p className="mt-4 text-base leading-8 text-[#d5dae3]">
                  Demand ESP, Spark’s forecasting engine, reads your stock history to find when each item was out of stock and estimates the demand lost in each month, so the forecast learns from demand rather than from the shortage. Where your stock records allow it, it counts availability hour by hour, the kind of correction that recovered most of the missing demand in this study.
                </p>
                <p className="mt-4 text-sm leading-7 text-[#b8bfcc]">In our public-data forecasting test on 799 Iowa products, Demand ESP’s six-month forecast error was 30% lower than forecasting from last month’s sales.</p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Link to="/demand-forecasting-software/" className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-6 text-sm font-semibold">How Demand ESP works <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
                  <a href="https://app.sparkinventory.com/sign-up" className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-6 text-sm font-semibold hover:bg-white/[0.08]">Start Free</a>
                </div>
              </div>
            </div>
          </section>

          <section aria-labelledby="method" className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[880px]">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Methodology</p>
              <h2 id="method" className="mt-5 text-3xl font-bold tracking-tight">Data and method</h2>
              <div className="mt-6 space-y-4 text-sm leading-7 text-[#b8bfcc]">
                <p><Database className="mr-2 inline h-4 w-4 text-cyan-400" aria-hidden="true" /><span className="font-semibold text-white">Data.</span> <a className="text-cyan-200 underline underline-offset-4" href={dataset.url}>{dataset.name}</a> by {dataset.publisher}, released under {dataset.licence} (revision {dataset.revision}): {fmt(dataset.storeProductDays)} store-product days, {fmt(dataset.series)} store-product pairs, {fmt(dataset.stores)} stores, {dataset.firstDay} to {dataset.lastDay}. Each day records sales and an in-stock or out-of-stock flag for every hour. We used the trading hours 06:00 to 21:59, matching the publisher’s own stock-hour count.</p>
                <p><span className="font-semibold text-white">Stockout facts.</span> Computed on every row. A 30-day window is 30 consecutive days of one store-product pair, counted from its first day in the data.</p>
                <p><span className="font-semibold text-white">Hidden demand.</span> For each window, estimated demand is observed sales scaled up by the time the item was available. One estimate counts in-stock hours; the other weights each hour by that product category’s normal hourly sales, measured on days with no stockout. Hidden demand is estimated demand minus sales, as a share of estimated demand. These are estimates, not observed demand, and the controlled test above shows how far each one can be off.</p>
                <p><span className="font-semibold text-white">Pre-registration.</span> The analysis plan was written and committed on 2026-11-21, before any result was computed, and the results were added below it without changing it. An earlier 90-day sample from the same publisher (FreshRetailNet-50K) gave nearly the same picture: 19.9% of trading hours out of stock and 83% of stockout hours on days with a sale.</p>
                <p><span className="font-semibold text-white">Limits.</span> One retailer’s fresh grocery stores in China. Quantities are rescaled by the publisher. Other categories, channels and countries will show different levels; the late-day pattern and the day-level blind spot are the parts most likely to carry over.</p>
              </div>

              <div className="mt-10 rounded-2xl border border-white/[0.10] bg-white/[0.03] p-6">
                <p className="flex items-center gap-2 text-sm font-semibold"><Quote className="h-4 w-4 text-cyan-400" aria-hidden="true" /> Cite this study</p>
                <p className="mt-3 text-sm leading-7 text-[#d5dae3]">{studyCitation}</p>
                <p className="mt-3 text-xs leading-6 text-[#a3adbd]">You may quote and chart these figures with a link to this page. Please also credit {dataset.name} by {dataset.publisher} (<a className="underline underline-offset-4" href={dataset.licenceUrl}>{dataset.licence}</a>) and keep the dataset label with the numbers.</p>
              </div>
            </div>
          </section>

          <section id="faq" aria-labelledby="faq-title" className="border-t border-white/[0.06] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[880px]">
              <h2 id="faq-title" className="text-3xl font-bold tracking-tight">Questions</h2>
              <div className="mt-8 divide-y divide-white/[0.08] rounded-2xl border border-white/[0.08]">
                {stockoutStudyFaqs.map(({ question, answer }) => (
                  <details key={question} className="group p-5">
                    <summary className="cursor-pointer list-none text-base font-semibold text-white">{question}</summary>
                    <p className="mt-3 text-sm leading-7 text-[#b8bfcc]">{answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        </article>
      </main>
      <AgencyFooter />
    </div>
  );
}
