import {
  ArrowRight, Barcode, ChartNoAxesCombined, Check, FileSpreadsheet, MessageSquareText, Plug, Warehouse,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyHeader from '../agency/AgencyHeader';
import AgencyFooter from '../agency/AgencyFooter';
import BookACallButton from '../agency/BookACallButton';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { buildBandCtaHref, useCtaLinks } from '../agency/ctaLinks';
import { revenueBands } from '../agency/pricingData';
import { alternativeOptions, checkedDates, type AlternativeKey } from '../agency/competitors/alternativesData';
import PlanComparisonTable from '../agency/competitors/PlanComparisonTable';
import { smallBusinessChecklist, smallBusinessFaqs } from '../content/smallBusiness';

const heroFacts = [
  'Free under $150K revenue',
  'Paid plans from $149 a month',
  'All features on every plan',
  'Unlimited users, SKUs, and locations',
];

const capabilities = [
  {
    icon: Warehouse,
    title: 'Stock you can trust',
    body: 'Items, variants, bundles, and stock levels by location, updated from every channel you sell on.',
    href: '/features/inventory/',
    link: 'Inventory management',
  },
  {
    icon: ChartNoAxesCombined,
    title: 'A demand forecast for every SKU',
    body: 'Demand ESP reads each item’s sales history, seasonality, and stockouts, so you know what will sell, not just what is low.',
    href: '/demand-forecasting-software/',
    link: 'Demand forecasting',
  },
  {
    icon: FileSpreadsheet,
    title: 'Draft purchase orders to approve',
    body: 'Spark recommends what to buy, when, and how much, then drafts the purchase order with the reasoning attached.',
    href: '/features/purchasing/',
    link: 'Purchasing',
  },
  {
    icon: Barcode,
    title: 'Barcode scanning on your phone',
    body: 'Receive, pick, pack, count, and move stock from iPhone, iPad, or Android with the camera or a rugged scanner.',
    href: '/features/mobile/',
    link: 'Mobile app',
  },
  {
    icon: Plug,
    title: 'Connected to your store and books',
    body: 'Shopify, Amazon, WooCommerce, Square, Etsy, QuickBooks Online, Xero, and more feed one inventory plan.',
    href: '/integrations/',
    link: 'Integrations',
  },
  {
    icon: MessageSquareText,
    title: 'Run it by text',
    body: 'On paid plans ($149/mo and up), Sparki texts you when an item will run short and lets you approve the drafted order with a reply.',
    href: '/text-with-sparki/',
    link: 'Text with Sparki',
  },
];

const comparedTools: AlternativeKey[] = ['spark', 'zoho', 'inflow', 'fishbowl', 'katana'];

// The compared tools whose pricing page lists a free plan, Spark first.
const freePlanTools = comparedTools.filter((key) => alternativeOptions[key].freePlan);
const paidOnlyTools = comparedTools.filter((key) => !alternativeOptions[key].freePlan);

export function SmallBusinessInventoryPage() {
  const { signupUrl, bookUrl } = useCtaLinks({ source: 'small-business-inventory-software' });

  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <section className="relative overflow-hidden px-6 pb-20 pt-28 md:px-8 lg:pb-24 lg:pt-32">
          <div className="absolute inset-0 dot-grid opacity-35" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(34,211,238,0.12),transparent_65%)]" />
          <div className="relative z-10 mx-auto max-w-[1180px] text-center">
            <ScrollReveal>
              <p className="inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-sm text-cyan-100">
                Inventory software and programs for small business
              </p>
              <h1 className="mx-auto mt-6 max-w-5xl text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-[4.6rem]">
                Small Business Inventory Software
                <span className="block bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-400 bg-clip-text text-transparent">That Tells You What to Buy Next</span>
              </h1>
              <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Spark Inventory is a cloud inventory program for small product businesses. Track stock across every location and channel, scan barcodes from your phone, and get a demand forecast for each SKU that turns into a draft purchase order you approve. Start free, and add your whole team when you upgrade.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <a href={signupUrl} className="inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-8 text-sm font-semibold text-white transition-transform hover:scale-[1.02]">Start Free</a>
                <BookACallButton url={bookUrl} className="inline-flex h-12 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-8 text-sm font-semibold text-white transition-colors hover:bg-white/[0.08]">Book a demo</BookACallButton>
              </div>
              <ul className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-[#c9d1dc]">
                {heroFacts.map((fact) => (
                  <li key={fact} className="inline-flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                    {fact}
                  </li>
                ))}
              </ul>
            </ScrollReveal>
          </div>
        </section>

        <section aria-labelledby="needs-heading" className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-16 md:px-8 lg:py-24">
          <div className="mx-auto max-w-[1180px]">
            <ScrollReveal className="max-w-3xl">
              <p className="text-sm font-semibold text-cyan-300">One system instead of a spreadsheet</p>
              <h2 id="needs-heading" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">What a small business inventory system should do</h2>
              <p className="mt-4 text-base leading-7 text-[#b8bfcc]">Most small businesses start with a spreadsheet and a reorder point. That works until you add a second channel, a second location, or a supplier with a long lead time. Spark keeps the count, then plans the buy.</p>
            </ScrollReveal>
            <ScrollReveal staggerChildren={70} className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {capabilities.map((item, index) => {
                const Icon = item.icon;
                return (
                  <RevealItem key={item.title} index={index}>
                    <article className="flex h-full flex-col rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                      <h3 className="mt-5 text-lg font-semibold">{item.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-[#8b95a8]">{item.body}</p>
                      <Link to={item.href} className="group mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-cyan-200 hover:text-white">
                        {item.link}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    </article>
                  </RevealItem>
                );
              })}
            </ScrollReveal>
          </div>
        </section>

        <section aria-labelledby="plans-heading" className="px-6 py-16 md:px-8 lg:py-24">
          <div className="mx-auto max-w-[1180px]">
            <ScrollReveal className="max-w-3xl">
              <p className="text-sm font-semibold text-cyan-300">Priced by revenue</p>
              <h2 id="plans-heading" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Every feature included, free under $150K</h2>
              <p className="mt-4 text-base leading-7 text-[#b8bfcc]">Start free under $150K annual revenue with a limited Sparki allowance, then scale by revenue with full Sparki AI and a 14-day free trial. Unlimited users on every plan.</p>
            </ScrollReveal>
            <ScrollReveal staggerChildren={80} className="mt-10 grid gap-4 md:grid-cols-3">
              {revenueBands.slice(0, 3).map((band, index) => (
                <RevealItem key={band.id} index={index}>
                  <article className="flex h-full flex-col rounded-2xl border border-white/[0.08] bg-[#0a0d14] p-6">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">{band.trialLabel}</p>
                    <h3 className="mt-3 text-xl font-semibold">{band.label} revenue</h3>
                    <p className="mt-1 text-2xl font-bold">{band.price}<span className="text-sm font-medium text-[#8b95a8]">{band.period ?? ''}</span></p>
                    <p className="mt-1 text-xs text-[#8b95a8]">Unlimited users, SKUs, and locations</p>
                    <ul className="mt-4 flex-1 space-y-2 text-sm text-[#c9d1dc]">
                      {[
                        'Demand ESP forecasts, purchasing, warehousing, and BOMs',
                        band.sparkiAccess,
                        `${band.onboarding} · ${band.support}`,
                      ].map((feature) => (
                        <li key={feature} className="flex gap-2">
                          <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <a
                      href={buildBandCtaHref(band, signupUrl)}
                      data-plan={band.signupPlan}
                      data-revenue-band={band.id}
                      className="mt-5 inline-flex min-h-10 items-center justify-center rounded-full border border-white/15 px-4 text-xs font-semibold text-white transition-colors hover:border-cyan-300/45 hover:text-cyan-200"
                    >
                      {band.ctaLabel}
                    </a>
                  </article>
                </RevealItem>
              ))}
            </ScrollReveal>
            <p className="mt-6 text-sm text-[#8b95a8]">
              Over $2M in annual revenue? Monthly tiers continue at $399, $599, $1,099, $1,999, and custom above $40M (with 30% off annually for a limited time), with every feature and manufacturing BOMs included.{' '}
              <Link to="/pricing/" className="font-semibold text-cyan-200 underline-offset-4 hover:underline">See all revenue tiers.</Link>
            </p>
          </div>
        </section>

        <section aria-labelledby="cost-heading" className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-16 md:px-8 lg:py-24">
          <div className="mx-auto max-w-[1180px]">
            <ScrollReveal className="max-w-3xl">
              <p className="text-sm font-semibold text-cyan-300">Inventory software cost</p>
              <h2 id="cost-heading" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">What small business inventory software costs</h2>
              <p className="mt-4 text-base leading-7 text-[#b8bfcc]">Published prices and user limits for five tools small businesses often compare. Price is only part of it: check what each plan caps and whether forecasting is included.</p>
            </ScrollReveal>
            <PlanComparisonTable tools={comparedTools} />
          </div>
        </section>

        <section aria-labelledby="free-heading" className="px-6 py-16 md:px-8 lg:py-24">
          <div className="mx-auto max-w-[1080px]">
            <ScrollReveal className="max-w-3xl">
              <p className="text-sm font-semibold text-cyan-300">Free plans</p>
              <h2 id="free-heading" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Free inventory programs for small business</h2>
              <p className="mt-4 text-base leading-7 text-[#b8bfcc]">A free plan is the cheapest way to move off a spreadsheet, but each one stops somewhere: at a number of orders, SKUs, users, or features. Check where before you import your catalog.</p>
            </ScrollReveal>
            <ScrollReveal>
              <ul className="mt-10 grid gap-4 md:grid-cols-3">
                {freePlanTools.map((key) => {
                  const option = alternativeOptions[key];
                  const isSpark = key === 'spark';
                  return (
                    <li key={key} className={`rounded-2xl border p-6 ${isSpark ? 'border-cyan-300/30 bg-cyan-300/[0.06]' : 'border-white/[0.08] bg-[#0a0d14]'}`}>
                      <h3 className={`text-lg font-semibold ${isSpark ? 'text-cyan-100' : 'text-white'}`}>{option.name}</h3>
                      <p className="mt-2 text-sm leading-6 text-[#8b95a8]">{option.freePlan}</p>
                    </li>
                  );
                })}
              </ul>
            </ScrollReveal>
            <p className="mt-5 text-xs leading-6 text-[#7f8999]">
              {paidOnlyTools.map((key) => alternativeOptions[key].name).join(' and ')} list no free plan on their pricing pages. Free plan details come from each vendor’s public pricing page, checked {checkedDates(freePlanTools)}.
            </p>
          </div>
        </section>

        <section aria-labelledby="choose-heading" className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-16 md:px-8 lg:py-24">
          <div className="mx-auto max-w-[1080px]">
            <ScrollReveal className="max-w-3xl">
              <p className="text-sm font-semibold text-cyan-300">Buyer’s checklist</p>
              <h2 id="choose-heading" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">How to choose an inventory system for a small business</h2>
            </ScrollReveal>
            <ScrollReveal>
              <ol className="mt-10 grid gap-4 md:grid-cols-2">
                {smallBusinessChecklist.map((item, index) => (
                  <li key={item.title} className="rounded-2xl border border-white/[0.08] bg-[#0a0d14] p-6">
                    <span className="font-mono text-xs text-cyan-300">0{index + 1}</span>
                    <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#8b95a8]">{item.body}</p>
                  </li>
                ))}
              </ol>
            </ScrollReveal>
          </div>
        </section>

        <section id="faq" className="scroll-mt-16 px-6 py-16 md:px-8 lg:py-24">
          <div className="mx-auto grid max-w-[1080px] gap-12 lg:grid-cols-[0.75fr_1.25fr]">
            <ScrollReveal>
              <p className="text-sm font-semibold text-violet-300">Small business inventory FAQ</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight">Answers before you switch from spreadsheets</h2>
              <div className="mt-6 space-y-3 text-sm">
                <Link to="/cloud-inventory-management-software/" className="block text-cyan-300 hover:text-cyan-200">Cloud inventory management software →</Link>
                <Link to="/what-is-inventory-management/" className="block text-cyan-300 hover:text-cyan-200">What is inventory management? →</Link>
                <Link to="/reorder-point-calculator/" className="block text-cyan-300 hover:text-cyan-200">Reorder point calculator →</Link>
                <Link to="/shopify-inventory-management/" className="block text-cyan-300 hover:text-cyan-200">Shopify inventory management →</Link>
              </div>
            </ScrollReveal>
            <div className="space-y-3">
              {smallBusinessFaqs.map(({ question, answer }, index) => (
                <ScrollReveal key={question} delay={Math.min(index * 0.05, 0.18)}>
                  <details className="group rounded-2xl border border-white/[0.08] bg-[#080b11] open:bg-white/[0.04]">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-5 px-5 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                      {question}
                      <span className="text-cyan-300 transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="px-5 pb-5 text-sm leading-7 text-[#8b95a8]">{answer}</p>
                  </details>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden border-t border-white/[0.06] px-6 py-20 text-center md:px-8 lg:py-28">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_75%_at_50%_100%,rgba(34,211,238,0.10),transparent_68%)]" />
          <ScrollReveal className="relative mx-auto max-w-3xl">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">See your first forecast for free</h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-[#b8bfcc]">Connect your store or import a file. Sparki maps and validates your data for you to approve, with no onboarding fee.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <a href={signupUrl} className="inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-8 text-sm font-semibold text-white transition-transform hover:scale-[1.02]">Start Free</a>
              <BookACallButton url={bookUrl} className="inline-flex h-12 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-8 text-sm font-semibold text-white hover:bg-white/[0.08]">Book a demo</BookACallButton>
            </div>
          </ScrollReveal>
        </section>
      </main>
      <AgencyFooter />
    </div>
  );
}
