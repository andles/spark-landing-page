import {
  ArrowRight, Barcode, ChartNoAxesCombined, Check, Cloud, FileSpreadsheet, Plug, Warehouse,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyHeader from '../agency/AgencyHeader';
import AgencyFooter from '../agency/AgencyFooter';
import BookACallButton from '../agency/BookACallButton';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { useCtaLinks } from '../agency/ctaLinks';
import type { AlternativeKey } from '../agency/competitors/alternativesData';
import PlanComparisonTable from '../agency/competitors/PlanComparisonTable';
import {
  cloudBuyingChecklist,
  cloudInventoryFaqs,
  cloudSystemParts,
  cloudVersusOnPremise,
} from '../content/cloudInventory';

const CTA_OPTIONS = { source: 'cloud-inventory-management-software' } as const;

const primaryButton =
  'inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-8 text-sm font-semibold text-white transition-transform hover:scale-[1.02]';
const secondaryButton =
  'inline-flex h-12 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-8 text-sm font-semibold text-white transition-colors hover:bg-white/[0.08]';

const heroFacts = [
  'Runs in your browser and on your phone',
  'A demand forecast for every SKU',
  'Free under $150K revenue',
  'Unlimited users on every plan',
];

const sparkCapabilities = [
  {
    icon: Warehouse,
    title: 'Live stock by location',
    body: 'On-hand, allocated, and incoming quantities for every item, variant, and bundle in each warehouse, store, or 3PL.',
    href: '/features/inventory/',
    link: 'Inventory management',
  },
  {
    icon: Plug,
    title: 'Your channels and books, connected',
    body: 'Shopify, Amazon, WooCommerce, Square, Etsy, QuickBooks Online, Xero, and more feed one inventory record.',
    href: '/integrations/',
    link: 'Integrations',
  },
  {
    icon: ChartNoAxesCombined,
    title: 'A forecast for every SKU',
    body: 'Demand ESP reads each item’s sales across channels, its seasonality, and the days it was out of stock.',
    href: '/demand-forecasting-software/',
    link: 'Demand forecasting',
  },
  {
    icon: FileSpreadsheet,
    title: 'Draft purchase orders to approve',
    body: 'Spark recommends what to buy, when, and how much from real supplier lead times, then drafts the order with its reasoning.',
    href: '/features/purchasing/',
    link: 'Purchasing',
  },
  {
    icon: Barcode,
    title: 'Scan from any phone',
    body: 'Receive, pick, pack, count, and move stock from iPhone, iPad, or Android with the camera or a rugged scanner.',
    href: '/features/mobile/',
    link: 'Mobile app',
  },
  {
    icon: Cloud,
    title: 'Ask from ChatGPT or Claude',
    body: 'Connect your AI assistant to your Spark workspace and ask what is running low or what to buy this week.',
    href: '/chatgpt-inventory-management/',
    link: 'Spark in ChatGPT and Claude',
  },
];

const comparedTools: AlternativeKey[] = ['spark', 'zoho', 'inflow', 'katana', 'fishbowl'];

export function CloudInventoryManagementPage() {
  const { signupUrl, bookUrl } = useCtaLinks(CTA_OPTIONS);

  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <section className="relative overflow-hidden px-6 pb-20 pt-28 md:px-8 lg:pb-24 lg:pt-32">
          <div className="absolute inset-0 dot-grid opacity-35" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(34,211,238,0.12),transparent_65%)]" />
          <div className="relative z-10 mx-auto max-w-[1180px] text-center">
            <ScrollReveal>
              <p className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-sm text-cyan-100">
                <Cloud className="h-4 w-4" aria-hidden="true" />
                Cloud-based inventory management
              </p>
              <h1 className="mx-auto mt-6 max-w-5xl text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-[4.6rem]">
                Cloud Inventory Management Software
                <span className="block bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-400 bg-clip-text text-transparent">That Plans the Next Purchase Order</span>
              </h1>
              <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                A cloud-based inventory management system keeps stock, orders, and purchasing online, so your whole team and every sales channel work from the same live numbers. Spark Inventory adds the plan on top: a demand forecast for each SKU that becomes a draft purchase order you approve.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <a href={signupUrl} className={primaryButton}>Start Free</a>
                <BookACallButton url={bookUrl} className={secondaryButton}>Book a demo</BookACallButton>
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

        <section aria-labelledby="how-heading" className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-16 md:px-8 lg:py-24">
          <div className="mx-auto max-w-[1180px]">
            <ScrollReveal className="max-w-3xl">
              <p className="text-sm font-semibold text-cyan-300">How it works</p>
              <h2 id="how-heading" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">How a cloud-based inventory management system works</h2>
              <p className="mt-4 text-base leading-7 text-[#b8bfcc]">A cloud inventory system sits in the middle of the tools you already use. Because it runs on the provider’s servers, updates, backups, and access from a new device are handled for you.</p>
            </ScrollReveal>
            <ScrollReveal staggerChildren={70} className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              {cloudSystemParts.map((part, index) => (
                <RevealItem key={part.title} index={index}>
                  <article className="h-full rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6">
                    <span className="font-mono text-xs text-cyan-300">0{index + 1}</span>
                    <h3 className="mt-4 text-lg font-semibold">{part.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#8b95a8]">{part.body}</p>
                  </article>
                </RevealItem>
              ))}
            </ScrollReveal>
          </div>
        </section>

        <section aria-labelledby="compare-heading" className="px-6 py-16 md:px-8 lg:py-24">
          <div className="mx-auto max-w-[1180px]">
            <ScrollReveal className="max-w-3xl">
              <p className="text-sm font-semibold text-cyan-300">Cloud inventory software compared</p>
              <h2 id="compare-heading" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Cloud inventory management software: prices and plans</h2>
              <p className="mt-4 text-base leading-7 text-[#b8bfcc]">Published prices, user limits, and how far each tool goes toward planning the buy, for five cloud inventory systems small and mid-sized product businesses often compare.</p>
            </ScrollReveal>
            <PlanComparisonTable tools={comparedTools} />
            <p className="mt-4 text-sm text-[#8b95a8]">
              Comparing on price for a smaller team?{' '}
              <Link to="/small-business-inventory-software/" className="font-semibold text-cyan-200 underline-offset-4 hover:underline">See the small business inventory software guide</Link>, including free plans.
            </p>
          </div>
        </section>

        <section aria-labelledby="onprem-heading" className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-16 md:px-8 lg:py-24">
          <div className="mx-auto max-w-[1080px]">
            <ScrollReveal className="max-w-3xl">
              <p className="text-sm font-semibold text-cyan-300">Cloud vs on-premise</p>
              <h2 id="onprem-heading" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Cloud vs on-premise inventory software</h2>
            </ScrollReveal>
            <ScrollReveal className="mt-10 overflow-hidden rounded-2xl border border-white/[0.08]">
              <div className="hidden grid-cols-[1fr_1.4fr_1.4fr] gap-6 border-b border-white/[0.08] bg-white/[0.03] px-6 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-white/45 md:grid">
                <span>Question</span><span>Cloud</span><span>On-premise</span>
              </div>
              {cloudVersusOnPremise.map((row) => (
                <div key={row.question} className="grid gap-3 border-b border-white/[0.06] px-6 py-5 last:border-b-0 md:grid-cols-[1fr_1.4fr_1.4fr] md:gap-6">
                  <p className="font-semibold">{row.question}</p>
                  {([['Cloud', row.cloud], ['On-premise', row.onPremise]] as const).map(([label, value]) => (
                    <div key={label}>
                      <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/35 md:hidden">{label}</p>
                      <p className="text-sm leading-6 text-[#aeb6c3]">{value}</p>
                    </div>
                  ))}
                </div>
              ))}
            </ScrollReveal>
            <p className="mt-6 max-w-3xl text-sm leading-7 text-[#8b95a8]">On-premise software can still make sense for a business with strict offline requirements and its own IT team. For most small and mid-sized product businesses, cloud software removes the server, the upgrade projects, and the version problems that come with them.</p>
          </div>
        </section>

        <section aria-labelledby="spark-heading" className="px-6 py-16 md:px-8 lg:py-24">
          <div className="mx-auto max-w-[1180px]">
            <ScrollReveal className="max-w-3xl">
              <p className="text-sm font-semibold text-cyan-300">Spark Inventory</p>
              <h2 id="spark-heading" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Cloud inventory that tells you what to buy next</h2>
              <p className="mt-4 text-base leading-7 text-[#b8bfcc]">Seeing 800 units on hand does not say whether that covers ten days or ten weeks. Spark keeps the live count, then answers the planning question: what to order, how much, and when.</p>
            </ScrollReveal>
            <ScrollReveal staggerChildren={70} className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {sparkCapabilities.map((item, index) => {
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

        <section aria-labelledby="choose-heading" className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-16 md:px-8 lg:py-24">
          <div className="mx-auto max-w-[1080px]">
            <ScrollReveal className="max-w-3xl">
              <p className="text-sm font-semibold text-cyan-300">Buyer’s checklist</p>
              <h2 id="choose-heading" className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">How to choose cloud inventory management software</h2>
              <p className="mt-4 text-base leading-7 text-[#b8bfcc]">Take these questions to a demo or a free trial, and choose for the decision that is breaking down today: stockouts, cash tied up in slow stock, or purchasing that takes too long.</p>
            </ScrollReveal>
            <ScrollReveal>
              <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {cloudBuyingChecklist.map((item, index) => (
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
              <p className="text-sm font-semibold text-violet-300">Cloud inventory FAQ</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight">Common questions</h2>
              <div className="mt-6 space-y-3 text-sm">
                <Link to="/small-business-inventory-software/" className="block text-cyan-300 hover:text-cyan-200">Small business inventory software →</Link>
                <Link to="/what-is-inventory-management/" className="block text-cyan-300 hover:text-cyan-200">What is inventory management? →</Link>
                <Link to="/pricing/" className="block text-cyan-300 hover:text-cyan-200">Spark Inventory pricing →</Link>
              </div>
            </ScrollReveal>
            <div className="space-y-3">
              {cloudInventoryFaqs.map(({ question, answer }, index) => (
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
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Move your inventory to the cloud for free</h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-[#b8bfcc]">Connect your store or import a spreadsheet. Sparki maps and validates your data for you to approve, with no onboarding fee.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <a href={signupUrl} className={primaryButton}>Start Free</a>
              <BookACallButton url={bookUrl} className={secondaryButton}>Book a demo</BookACallButton>
            </div>
          </ScrollReveal>
        </section>
      </main>
      <AgencyFooter />
    </div>
  );
}
