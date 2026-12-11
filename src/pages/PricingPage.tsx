import { ArrowRight, CircleCheck, Database, Gauge, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyCTASection from '../agency/AgencyCTASection';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import AgencyPricingSection from '../agency/AgencyPricingSection';
import CapterraReview from '../agency/CapterraReview';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { useCtaLinks } from '../agency/ctaLinks';
import { pricingFaqs } from '../agency/pricingData';
import { comparisonPages } from '../agency/competitors/comparisonPages';
import { useScrollToHashOnMount } from '../hooks/useScrollToHash';

const planSignals = [
  {
    icon: Gauge,
    title: 'Priced by revenue, not seats or SKUs',
    body: 'One monthly price matched to your trailing 12-month revenue. No per-user fees, no SKU caps, and no order overage blocks.',
  },
  {
    icon: UsersRound,
    title: 'Every feature unlocked from day one',
    body: 'Demand ESP forecasting, purchasing, warehousing, mobile scanning, and manufacturing BOMs come included on every tier, including Free.',
  },
  {
    icon: Database,
    title: 'No card upfront, zero surprise charges',
    body: 'Try everything free for 14 days while Spark calculates your revenue tier. Under $250K continues at $0/mo automatically; above $250K, add a card at day 14 (monthly or 30% off annually) or pause cleanly.',
  },
] as const;

const PRICING_HERO_CTA_OPTIONS = { source: 'pricing_page' } as const;

export function PricingPage() {
  const { signupUrl } = useCtaLinks(PRICING_HERO_CTA_OPTIONS);
  useScrollToHashOnMount();

  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <section className="relative overflow-hidden px-6 pb-2 pt-24 md:px-8 lg:pt-28">
          <div className="absolute inset-0 dot-grid opacity-25" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_-10%,rgba(163,230,53,0.12),rgba(6,182,212,0.08)_38%,transparent_68%)]" />
          <div className="absolute -right-48 top-28 h-[560px] w-[560px] rounded-full bg-violet-500/[0.1] blur-[130px]" />
          <div className="relative z-10 mx-auto max-w-[1080px] text-center">
            <h1 className="mx-auto max-w-5xl text-3xl font-bold leading-[1.08] tracking-[-0.045em] sm:text-5xl">
              Spark Inventory pricing
              <span
                className="block bg-gradient-to-r from-lime-200 via-cyan-200 to-violet-300 bg-clip-text pb-[0.1em] text-xl text-transparent sm:text-4xl"
                style={{ fontFamily: "'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', Georgia, serif", fontStyle: 'italic', fontWeight: 400 }}
              >
                Start 14 days free. Free forever under $250K.
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-3xl text-sm leading-6 text-[#b8bfcc] sm:text-base sm:leading-7">
              Everyone drops into a 14-day full-access trial with no credit card required. As you sync orders, Spark calculates your trailing 12-month revenue tier automatically: roll straight onto Free ($0/mo, limited Sparki) under $250K, or add a card at day 14 for your matched plan with all features included (monthly or limited-time 30% off annual).
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <a href={signupUrl} className="inline-flex h-12 items-center justify-center rounded-full bg-lime-300 px-8 text-sm font-semibold text-[#071009] transition-all hover:scale-[1.02] hover:bg-lime-200">
                Start 14-day free trial
              </a>
              <a href="#plans" className="hidden h-12 items-center sm:inline-flex justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-8 text-sm font-semibold transition-colors hover:bg-white/[0.08]">
                See Revenue Tiers <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
            <div className="mx-auto mt-5 hidden max-w-3xl flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-white/45 sm:flex">
              {['14 days free, no card required', 'Free ongoing under $250K', 'Limited-time 30% off annual'].map((item) => (
                <span key={item} className="inline-flex items-center gap-2"><CircleCheck className="h-3.5 w-3.5 text-lime-300" aria-hidden="true" />{item}</span>
              ))}
            </div>
          </div>
        </section>

        {/* Plans and prices come straight after the hero, so a visitor who
            only reads the first screen still sees what each plan costs. */}
        <div id="plans" className="scroll-mt-16">
          <AgencyPricingSection detailed />
        </div>

        <CapterraReview className="pt-0 lg:pt-0" />

        <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-16 md:px-8 lg:py-20">
          <ScrollReveal staggerChildren={90} className="mx-auto grid max-w-[1180px] gap-4 md:grid-cols-3">
            {planSignals.map((signal, index) => {
              const Icon = signal.icon;
              return (
                <RevealItem key={signal.title} index={index}>
                  <article className="h-full rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-7">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.07] text-cyan-300">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h2 className="mt-6 text-lg font-semibold">{signal.title}</h2>
                    <p className="mt-3 text-sm leading-7 text-[#8b95a8]">{signal.body}</p>
                  </article>
                </RevealItem>
              );
            })}
          </ScrollReveal>
        </section>

        <section aria-labelledby="upgrading-heading" className="px-6 py-14 md:px-8 lg:py-16">
          <ScrollReveal className="mx-auto max-w-[1080px] rounded-3xl border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Upgrading from another system</p>
            <h2 id="upgrading-heading" className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">Bring the history you already have</h2>
            <ul className="mt-6 grid gap-4 text-sm leading-7 text-[#b8bfcc] md:grid-cols-2">
              <li className="flex gap-3">
                <CircleCheck className="mt-1 h-4 w-4 shrink-0 text-lime-300" aria-hidden="true" />
                <span>
                  Moving from Fishbowl?{' '}
                  <Link to="/fishbowl-alternative/#offer" className="font-semibold text-cyan-200 underline-offset-4 hover:underline">
                    See the Fishbowl bridge offer.
                  </Link>
                </span>
              </li>
              {comparisonPages.filter((page) => page.competitor !== 'Fishbowl').map((page) => (
                <li key={page.href} className="flex gap-3">
                  <CircleCheck className="mt-1 h-4 w-4 shrink-0 text-lime-300" aria-hidden="true" />
                  <span>
                    Moving from {page.competitor}?{' '}
                    <Link to={page.href} className="font-semibold text-cyan-200 underline-offset-4 hover:underline">
                      Compare {page.label}.
                    </Link>
                  </span>
                </li>
              ))}
            </ul>
          </ScrollReveal>
        </section>

        <section id="faq" className="scroll-mt-16 border-y border-white/[0.06] bg-[#080b12] px-6 py-20 md:px-8 lg:py-24">
          <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.65fr_1fr] lg:gap-20">
            <ScrollReveal>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-cyan-300">Pricing FAQ</p>
              <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Clear answers before you start</h2>
              <p className="mt-4 text-sm leading-7 text-[#8b95a8]">One complete platform across every revenue band, monthly or annual billing (limited-time 30% off), and a separate multi-client path for 3PLs.</p>
            </ScrollReveal>
            <ScrollReveal staggerChildren={60} className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {pricingFaqs.map((faq, index) => (
                <RevealItem key={faq.question} index={index}>
                  <details className="group py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">
                      {faq.question}
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p>
                  </details>
                </RevealItem>
              ))}
            </ScrollReveal>
          </div>
        </section>

        <AgencyCTASection />
      </main>
      <AgencyFooter />
    </div>
  );
}
