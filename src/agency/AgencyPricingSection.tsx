import { useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, Network, Sparkles } from 'lucide-react';
import ScrollReveal from './ScrollReveal';
import {
  ANNUAL_DISCOUNT_PERCENT,
  DEFAULT_PAID_BAND_ID,
  STANDARD_ANNUAL_DISCOUNT_PERCENT,
  includedFeatureGroups,
  revenueBands,
  threePlCallout,
  trialLifecycleSteps,
  type BillingCycle,
  type RevenueBand,
  type RevenueBandId,
} from './pricingData';
import { buildBandCtaHref, useCtaLinks, withSignupIntent } from './ctaLinks';
import { capturePricingBandSelected } from '../analytics';

const HOME_PRICING_CTA_OPTIONS = { source: 'home_pricing' } as const;
const PRICING_PAGE_CTA_OPTIONS = { source: 'pricing_page' } as const;

function withBillingParam(urlString: string, billing: BillingCycle): string {
  const url = new URL(urlString);
  url.searchParams.set('billing', billing);
  return url.toString();
}

function BillingCycleToggle({
  billingCycle,
  onChange,
}: {
  billingCycle: BillingCycle;
  onChange: (cycle: BillingCycle) => void;
}) {
  const isAnnual = billingCycle === 'annual';

  return (
    <div
      role="group"
      aria-label="Billing cycle"
      className="inline-flex flex-wrap items-center gap-1 rounded-full border border-white/[0.1] bg-black/45 p-1"
    >
      <button
        type="button"
        aria-pressed={!isAnnual}
        onClick={() => onChange('monthly')}
        className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-medium transition-all duration-200 ${
          !isAnnual
            ? 'bg-white text-[#06080d] shadow-sm'
            : 'text-[#b8bfcc] hover:text-white'
        }`}
      >
        Monthly
      </button>
      <button
        type="button"
        aria-pressed={isAnnual}
        onClick={() => onChange('annual')}
        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold transition-all duration-200 ${
          isAnnual
            ? 'bg-lime-300 text-[#071009] shadow-[0_6px_20px_rgba(163,230,53,0.25)]'
            : 'text-[#b8bfcc] hover:text-white'
        }`}
      >
        <span>Annual</span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] tracking-[0.04em] ${
            isAnnual ? 'bg-[#071009]/15 text-[#071009]' : 'bg-lime-300/15 text-lime-200'
          }`}
        >
          <span className="line-through opacity-65">{STANDARD_ANNUAL_DISCOUNT_PERCENT}%</span>
          <span>{ANNUAL_DISCOUNT_PERCENT}% off · Limited time</span>
        </span>
      </button>
    </div>
  );
}

function TrialLifecycleStrip() {
  return (
    <div className="mx-auto mt-10 max-w-[1180px]">
      <div className="grid gap-3 md:grid-cols-3">
        {trialLifecycleSteps.map((item) => (
          <div
            key={item.step}
            className="rounded-2xl border border-white/[0.08] bg-[#0a0e16] px-5 py-4"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">
              {item.step} · {item.timing}
            </p>
            <h3 className="mt-2 text-sm font-semibold text-white sm:text-base">{item.title}</h3>
            <p className="mt-1.5 text-xs leading-5 text-[#9aa3b2] sm:text-[13px]">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function UnifiedPricingEstimatorCard({
  signupUrl,
  bookUrl,
  selectedBand,
  explicitBand,
  billingCycle,
  hasExplicitBilling,
  onSelectBand,
  onChangeBillingCycle,
}: {
  signupUrl: string;
  bookUrl: string;
  selectedBand: RevenueBand;
  explicitBand: RevenueBand | undefined;
  billingCycle: BillingCycle;
  hasExplicitBilling: boolean;
  onSelectBand: (bandId: RevenueBandId) => void;
  onChangeBillingCycle: (cycle: BillingCycle) => void;
}) {
  const isContactBand = selectedBand.ctaKind === 'contact';
  const isAnnual = billingCycle === 'annual';
  const isDiscountedPaidBand = Boolean(!selectedBand.isFree && !isContactBand && isAnnual && selectedBand.annualPrice);

  const primarySignupHref =
    explicitBand && explicitBand.ctaKind !== 'contact'
      ? buildBandCtaHref(explicitBand, signupUrl, billingCycle)
      : hasExplicitBilling
        ? withBillingParam(signupUrl, billingCycle)
        : signupUrl;
  const secondaryTrialHref = hasExplicitBilling ? withBillingParam(signupUrl, billingCycle) : signupUrl;
  const contactHref = buildBandCtaHref(selectedBand, signupUrl, billingCycle);

  const displayPrice = isDiscountedPaidBand ? selectedBand.annualPrice! : selectedBand.price;

  const contextLabel = selectedBand.isFree
    ? 'After your 14-day full trial · Under $150K annual revenue'
    : isContactBand
      ? 'For $40M+ annual revenue · Tailored rollout & SLA'
      : `After your 14-day free trial · ${selectedBand.label} annual revenue`;

  const day15Outcome = selectedBand.isFree
    ? 'During the 14-day trial, Spark checks your revenue from the sales channels you connect. While you stay under $150K a year, you stay on Free: no card, no charge.'
    : isContactBand
      ? 'Start a 14-day cardless trial today, or scope a custom rollout and SLA with our team.'
      : isAnnual && selectedBand.annualTotal && selectedBand.annualSavings
        ? `Billed ${selectedBand.annualTotal}/yr (save ${selectedBand.annualSavings}/yr). $0 due today; add a card at day 14 or pause with zero charges.`
        : `$0 due today. At day 14, add a card for ${selectedBand.price}/mo to keep running, or pause with zero charges.`;

  return (
    <div className="mx-auto mt-5 max-w-[1180px]">
      <article className="relative overflow-hidden rounded-[28px] border border-white/[0.1] bg-[#0b1018] p-6 shadow-[0_24px_90px_rgba(6,182,212,0.08)] sm:p-8">
        <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-cyan-400/[0.08] blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-lime-300/[0.09] blur-[90px]" />
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-300 via-lime-300 to-emerald-400" />

        <div className="relative grid gap-6 lg:grid-cols-[1.22fr_0.78fr] lg:items-stretch">
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-cyan-300/25 bg-cyan-300/[0.08] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-200">
                    $0/mo ongoing under $150K
                  </span>
                  <span className="rounded-full border border-white/[0.1] bg-white/[0.03] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#b8bfcc]">
                    All features on all paid plans
                  </span>
                </div>
                <BillingCycleToggle billingCycle={billingCycle} onChange={onChangeBillingCycle} />
              </div>

              <div className="mt-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/50">
                  Estimate your post-trial price (trailing 12-month revenue)
                </p>
                <div
                  role="group"
                  aria-label="Trailing 12-month revenue band"
                  className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/[0.09] bg-black/40 p-1.5 sm:grid-cols-4"
                >
                  {revenueBands.map((band) => {
                    const active = band.id === selectedBand.id;
                    const activeClasses = band.isFree
                      ? 'bg-cyan-300 font-semibold text-[#041014] shadow-[0_6px_20px_rgba(34,211,238,0.22)]'
                      : 'bg-lime-300 font-semibold text-[#071009] shadow-[0_6px_20px_rgba(163,230,53,0.25)]';
                    const inactiveClasses = band.isFree
                      ? 'text-cyan-200/90 hover:bg-cyan-300/10 hover:text-cyan-100'
                      : 'text-[#b8bfcc] hover:bg-white/[0.06] hover:text-white';
                    return (
                      <button
                        key={band.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onSelectBand(band.id)}
                        className={`rounded-xl px-2 py-2.5 text-center font-mono text-[11px] transition-all duration-200 ${
                          active ? activeClasses : inactiveClasses
                        }`}
                      >
                        {band.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 border-b border-white/[0.08] pb-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className={`text-xs font-medium ${selectedBand.isFree ? 'text-cyan-200/90' : 'text-lime-200/90'}`}>
                    {contextLabel}
                  </p>
                </div>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
                  {isDiscountedPaidBand && (
                    <span className="font-mono text-2xl font-medium tracking-[-0.04em] text-white/40 line-through">
                      {selectedBand.price}
                    </span>
                  )}
                  <span className="font-mono text-[2.85rem] font-bold tracking-[-0.05em] text-white">
                    {displayPrice}
                  </span>
                  {selectedBand.period && (
                    <span className="text-sm text-white/55">
                      {selectedBand.period}
                      {isDiscountedPaidBand ? ', billed annually' : ''}
                    </span>
                  )}
                  {isDiscountedPaidBand && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/35 bg-amber-300/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-amber-200">
                      <span>Limited time ·</span>
                      <span className="line-through opacity-65">{STANDARD_ANNUAL_DISCOUNT_PERCENT}%</span>
                      <span className="font-semibold text-lime-200">{ANNUAL_DISCOUNT_PERCENT}% off</span>
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-5 text-[#9aa3b2] sm:text-[13px]">{day15Outcome}</p>
                <p className="mt-1 text-[11px] leading-4 text-white/45">All prices in US dollars (USD).</p>
              </div>

              <div className="mt-5 grid grid-cols-3 overflow-hidden rounded-2xl border border-white/[0.08] bg-black/25">
                <div className="min-w-0 border-r border-white/[0.08] px-3 py-3">
                  <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/35">Users</p>
                  <p className="mt-1 text-[13px] font-semibold text-white/95">Unlimited</p>
                </div>
                <div className="min-w-0 border-r border-white/[0.08] px-3 py-3">
                  <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/35">SKUs &amp; sites</p>
                  <p className="mt-1 text-[13px] font-semibold text-white/95">Unlimited</p>
                </div>
                <div className="min-w-0 px-3 py-3">
                  <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/35">Sparki AI</p>
                  {selectedBand.isFree ? (
                    <p className="mt-1 text-[13px] font-semibold text-cyan-200">Limited post-trial</p>
                  ) : (
                    <p className="mt-1 inline-flex items-center gap-1 text-[13px] font-semibold text-lime-200">
                      <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Full + SMS
                    </p>
                  )}
                </div>
              </div>
            </div>

            <ul className="mt-5 space-y-2.5">
              {[
                'Every feature included: forecasting, WMS, BOMs, B2B, accounting, API & MCP',
                selectedBand.isFree
                  ? 'Full Sparki AI during your 14-day trial, then a starter monthly allowance'
                  : 'Full Sparki AI, automation rules, and Text with Sparki by SMS',
                selectedBand.isFree
                  ? 'Unlimited users, SKUs, suppliers, and warehouses'
                  : 'Zero add-on modules · Guided onboarding & priority support included',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[13px] leading-5 text-[#c8d0dc]">
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                      selectedBand.isFree
                        ? 'border-cyan-300/25 bg-cyan-300/[0.09] text-cyan-200'
                        : 'border-lime-300/25 bg-lime-300/[0.09] text-lime-200'
                    }`}
                  >
                    <Check className="h-2.5 w-2.5" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-lime-300/30 bg-[#0f160f] p-6 shadow-[0_18px_60px_rgba(163,230,53,0.08)]">
            <div>
              <span className="inline-flex rounded-full border border-lime-300/25 bg-lime-300/[0.1] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-lime-200">
                No credit card required
              </span>
              <h3
                className="mt-5 text-[1.65rem] leading-[1.08] tracking-[-0.03em] text-white"
                style={{ fontFamily: "'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', Georgia, serif" }}
              >
                {selectedBand.isFree ? 'Start free. Stay free under $150K.' : 'Everyone starts with 14 days free'}
              </h3>
              <p className="mt-3 text-sm leading-6 text-[#b8c4b8]">
                No need to lock in a bracket today. Drop into the full platform right away and let Spark calculate your post-trial plan from your live sales history.
              </p>

              <ul className="mt-5 space-y-2.5 border-t border-white/[0.08] pt-5">
                {[
                  'Full Spark + full Sparki AI unlocked on day one',
                  'Stays $0/mo automatically if you are under $150K',
                  'Zero surprise charges: pauses at day 14 without a card',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[13px] leading-5 text-[#d4ded4]">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-lime-300/30 bg-lime-300/[0.12] text-lime-200">
                      <Check className="h-2.5 w-2.5" strokeWidth={2.5} aria-hidden="true" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-white/[0.08] pt-5">
              {isContactBand ? (
                <div className="space-y-2.5">
                  <a
                    href={contactHref}
                    data-plan={selectedBand.signupPlan}
                    data-revenue-band={selectedBand.id}
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-lime-200 bg-lime-300 px-5 text-center text-sm font-semibold text-[#071009] transition-all duration-300 hover:bg-lime-200"
                  >
                    Talk to our team
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href={secondaryTrialHref}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-white/15 px-4 text-center text-xs font-semibold text-white/85 transition-colors hover:border-white/30 hover:text-white"
                  >
                    Or start 14-day free trial (no card)
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              ) : (
                <a
                  href={primarySignupHref}
                  data-plan={explicitBand?.signupPlan}
                  data-revenue-band={explicitBand?.id}
                  data-billing={hasExplicitBilling || explicitBand ? billingCycle : undefined}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-lime-200 bg-lime-300 px-5 text-center text-sm font-semibold text-[#071009] transition-all duration-300 hover:bg-lime-200"
                >
                  {selectedBand.isFree ? 'Start free' : 'Start 14-day free trial'}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
              {selectedBand.isFree && (
                <p className="mt-2.5 text-center text-xs font-medium leading-5 text-lime-100/90">
                  Free for businesses under $150K a year. No card, no time limit.
                </p>
              )}
              {!isContactBand && (
                <a
                  href={bookUrl}
                  data-cta="book_demo"
                  className="mt-2.5 flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-white/15 px-4 text-center text-xs font-semibold text-white/85 transition-colors hover:border-white/30 hover:text-white"
                >
                  Prefer a walkthrough? Book a demo
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              <p className="mt-3 text-center text-[11px] leading-4 text-white/55">
                No card upfront · Monthly or annual ({ANNUAL_DISCOUNT_PERCENT}% off limited time) · Cancel anytime
              </p>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

function CompactIncludedStrip() {
  return (
    <ScrollReveal className="mx-auto mt-8 max-w-[1180px]">
      <div className="rounded-[26px] border border-white/[0.08] bg-[#090d15] p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-3 border-b border-white/[0.07] pb-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
              All features included
            </p>
            <h3 className="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl">
              Included on every tier, including Free under $150K
            </h3>
          </div>
          <Link
            to="/pricing/"
            className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold text-cyan-200 transition-colors hover:text-cyan-100 sm:text-sm"
          >
            Compare all revenue tiers &amp; FAQs
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {includedFeatureGroups.map((group) => (
            <div key={group.title} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 shrink-0 text-lime-300" aria-hidden="true" />
                <h4 className="text-sm font-semibold text-white">{group.title}</h4>
              </div>
              <p className="mt-1.5 text-xs leading-5 text-[#8b95a8]">{group.description}</p>
            </div>
          ))}
        </div>
      </div>
    </ScrollReveal>
  );
}

function SharedFeaturesMatrix() {
  return (
    <ScrollReveal className="mx-auto mt-10 max-w-[1180px]">
      <div className="rounded-[26px] border border-white/[0.08] bg-[#090d15] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-3 border-b border-white/[0.07] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
              All features included
            </p>
            <h3 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Included on every plan, including Free
            </h3>
          </div>
          <p className="max-w-md text-xs leading-5 text-[#8f98a9] sm:text-sm">
            Zero add-on modules and zero tier gates. Every paid plan includes all capabilities, onboarding, and priority support; Free has a limited monthly Sparki allowance.
          </p>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {includedFeatureGroups.map((group) => (
            <div key={group.title} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
              <h4 className="text-base font-semibold text-white">{group.title}</h4>
              <p className="mt-1.5 text-xs leading-5 text-[#8b95a8]">{group.description}</p>
              <ul className="mt-4 space-y-2">
                {group.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs leading-5 text-[#c2cad6]">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lime-300" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </ScrollReveal>
  );
}

function RevenueBandsTable({
  signupUrl,
  selectedBandId,
  billingCycle,
  onSelectBand,
}: {
  signupUrl: string;
  selectedBandId: RevenueBandId;
  billingCycle: BillingCycle;
  onSelectBand: (bandId: RevenueBandId) => void;
}) {
  const isAnnual = billingCycle === 'annual';

  return (
    <ScrollReveal className="mx-auto mt-20 max-w-[1180px]">
      <div id="revenue-bands" className="scroll-mt-24">
        <div className="mb-8 max-w-3xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
            All revenue bands
          </p>
          <h3 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Every revenue tier at a glance
          </h3>
          <p className="mt-4 text-sm leading-7 text-[#8f98a9] sm:text-base">
            Every signup starts with a 14-day full-access trial with no card required. Spark matches your workspace to your trailing 12-month revenue band automatically.
          </p>
        </div>

        <p className="mb-3 text-right font-mono text-[9px] uppercase tracking-[0.14em] text-white/35 sm:hidden">
          Swipe to compare →
        </p>
        <div className="overflow-x-auto rounded-[26px] border border-white/[0.08] bg-[#090c13]">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/[0.08] bg-white/[0.025]">
                <th className="sticky left-0 z-10 bg-[#0d1017] px-5 py-4 font-mono text-[10px] uppercase tracking-[0.15em] text-white/45">
                  Annual revenue
                </th>
                <th className="px-4 py-4 font-mono text-[10px] uppercase tracking-[0.15em] text-white/45">
                  {isAnnual ? `Annual rate (${ANNUAL_DISCOUNT_PERCENT}% off)` : 'Monthly price'}
                </th>
                <th className="px-4 py-4 font-mono text-[10px] uppercase tracking-[0.15em] text-white/45">
                  Users &amp; SKUs
                </th>
                <th className="px-4 py-4 font-mono text-[10px] uppercase tracking-[0.15em] text-white/45">
                  Sparki AI (post-trial)
                </th>
                <th className="px-4 py-4 font-mono text-[10px] uppercase tracking-[0.15em] text-white/45">
                  Onboarding &amp; support
                </th>
                <th className="px-4 py-4 text-right font-mono text-[10px] uppercase tracking-[0.15em] text-white/45">
                  Start
                </th>
              </tr>
            </thead>
            <tbody>
              {revenueBands.map((band) => {
                const href = buildBandCtaHref(band, signupUrl, billingCycle);
                const isSelectedBand = band.id === selectedBandId;
                const showAnnualRow = Boolean(isAnnual && !band.isFree && band.ctaKind !== 'contact' && band.annualPrice);
                const rowHighlight = isSelectedBand
                  ? band.isFree
                    ? 'bg-cyan-300/[0.08]'
                    : 'bg-lime-300/[0.07]'
                  : '';
                return (
                  <tr
                    key={band.id}
                    onClick={() => onSelectBand(band.id)}
                    className={`cursor-pointer border-b border-white/[0.055] last:border-0 transition-colors hover:bg-white/[0.03] ${rowHighlight}`}
                  >
                    <th className="sticky left-0 z-10 bg-[#090c13] px-5 py-4 text-sm font-semibold text-white">
                      <span>{band.label}</span>
                    </th>
                    <td className="px-4 py-4 font-mono text-sm font-bold text-white">
                      {showAnnualRow ? (
                        <div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-xs font-normal text-white/40 line-through">
                              {band.price}
                            </span>
                            <span>{band.annualPrice}</span>
                            {band.period && <span className="font-normal text-white/45">{band.period}</span>}
                          </div>
                          {band.annualTotal && (
                            <p className="mt-0.5 font-sans text-[11px] font-normal text-lime-200/80">
                              {band.annualTotal}/yr billed annually
                            </p>
                          )}
                        </div>
                      ) : (
                        <>
                          {band.price}
                          {band.period && <span className="font-normal text-white/45">{band.period}</span>}
                        </>
                      )}
                    </td>
                    <td className="px-4 py-4 text-xs text-[#b8bfcc]">Unlimited</td>
                    <td className="px-4 py-4 text-xs text-[#b8bfcc]">{band.sparkiAccess}</td>
                    <td className="px-4 py-4 text-xs text-[#a6afbd]">
                      {band.onboarding} · {band.support}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <a
                        href={href}
                        data-plan={band.signupPlan}
                        data-revenue-band={band.id}
                        data-billing={band.ctaKind === 'contact' ? undefined : billingCycle}
                        onClick={(event) => event.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-cyan-300/45 hover:text-cyan-200"
                      >
                        {band.ctaKind === 'contact' ? 'Contact' : '14-day trial'}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </ScrollReveal>
  );
}

function ThreePlCalloutCard({ signupUrl }: { signupUrl: string }) {
  const href = withSignupIntent(signupUrl, { plan: threePlCallout.signupPlan });

  return (
    <ScrollReveal className="mx-auto mt-8 max-w-[1180px]">
      <div
        id="3pl-plan"
        className="scroll-mt-24 flex flex-col justify-between gap-6 rounded-[26px] border border-fuchsia-300/20 bg-fuchsia-300/[0.04] p-6 sm:p-7 lg:flex-row lg:items-center"
      >
        <div className="max-w-2xl">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-fuchsia-300/25 bg-fuchsia-300/10 text-fuchsia-200">
              <Network className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-fuchsia-200">
              {threePlCallout.eyebrow}
            </p>
          </div>
          <h3 className="mt-3 text-xl font-semibold text-white">{threePlCallout.title}</h3>
          <p className="mt-2 text-sm leading-6 text-[#a7b0be]">{threePlCallout.description}</p>
          <p className="mt-2 text-xs text-fuchsia-200/80">{threePlCallout.signupNote}</p>
        </div>

        <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
          <a
            href={href}
            data-plan={threePlCallout.signupPlan}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-fuchsia-300/35 bg-fuchsia-300/10 px-5 text-sm font-semibold text-white transition-colors hover:bg-fuchsia-300/20"
          >
            {threePlCallout.ctaLabel}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={threePlCallout.exploreHref}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/15 px-5 text-sm font-semibold text-white/80 transition-colors hover:border-white/30 hover:text-white"
          >
            {threePlCallout.exploreLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </ScrollReveal>
  );
}

const subscribeToSearch = () => () => {};
const getClientSearch = () => window.location.search;
const getServerSearch = () => '';

export default function AgencyPricingSection({ detailed = false }: { detailed?: boolean }) {
  const { signupUrl, bookUrl } = useCtaLinks(detailed ? PRICING_PAGE_CTA_OPTIONS : HOME_PRICING_CTA_OPTIONS);
  const [userSelectedBandId, setUserSelectedBandId] = useState<RevenueBandId | null>(null);
  const [userBillingCycle, setUserBillingCycle] = useState<BillingCycle | null>(null);
  const search = useSyncExternalStore(subscribeToSearch, getClientSearch, getServerSearch);
  const params = new URLSearchParams(search);
  const requested = params.get('revenue_band') ?? params.get('plan');
  const urlMatchedBand = revenueBands.find(
    (band) => band.id === requested || band.signupPlan === requested,
  );
  const explicitBand =
    (userSelectedBandId ? revenueBands.find((band) => band.id === userSelectedBandId) : undefined) ??
    urlMatchedBand;
  const selectedBand =
    explicitBand ?? revenueBands.find((band) => band.id === DEFAULT_PAID_BAND_ID) ?? revenueBands[3];

  const rawBilling = params.get('billing');
  const urlBilling: BillingCycle | undefined =
    rawBilling === 'monthly' ? 'monthly' : rawBilling === 'annual' ? 'annual' : undefined;
  const billingCycle: BillingCycle = userBillingCycle ?? urlBilling ?? 'annual';
  const hasExplicitBilling = userBillingCycle !== null || urlBilling !== undefined;
  const selectBand = (bandId: RevenueBandId) => {
    setUserSelectedBandId(bandId);
    capturePricingBandSelected(bandId);
  };

  return (
    <section
      id="pricing"
      className={`relative scroll-mt-16 overflow-hidden bg-[#06080d] ${
        detailed ? 'pb-16 pt-8 lg:pb-24 lg:pt-10' : 'py-16 lg:py-24'
      }`}
    >
      <div className="pointer-events-none absolute -left-[260px] -top-[180px] h-[900px] w-[900px] bg-[radial-gradient(circle,rgba(6,182,212,0.09),transparent_62%)]" />
      <div className="pointer-events-none absolute -bottom-[200px] -right-[260px] h-[900px] w-[900px] bg-[radial-gradient(circle,rgba(217,70,239,0.08),transparent_62%)]" />

      <div className="relative z-10 mx-auto max-w-[1480px] px-5 md:px-8 lg:px-10">
        {detailed ? (
          <h2 className="text-center font-mono text-[10px] uppercase tracking-[0.23em] text-cyan-300">
            Preview your post-trial price · Everything included on all paid plans
          </h2>
        ) : (
          <ScrollReveal className="mx-auto max-w-4xl text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.23em] text-cyan-300">
              14-day free trial · No card required
            </p>
            <h2 className="mt-5 text-4xl font-bold leading-[1.02] tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
              {'Start 14 days free. '}
              <span
                className="block bg-gradient-to-r from-lime-200 via-cyan-200 to-violet-300 bg-clip-text text-transparent sm:inline"
                style={{ fontFamily: "'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', Georgia, serif", fontStyle: 'italic', fontWeight: 400 }}
              >
                Free forever under $150K.
              </span>
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#9aa3b2] sm:text-lg">
              Everyone drops into 14 days of full Spark and Sparki AI without a credit card. Spark calculates your revenue tier automatically from your connected channels: stay $0/mo under $150K, or add a card at day 14 to keep running.
            </p>
          </ScrollReveal>
        )}

        <UnifiedPricingEstimatorCard
          signupUrl={signupUrl}
          bookUrl={bookUrl}
          selectedBand={selectedBand}
          explicitBand={explicitBand}
          billingCycle={billingCycle}
          hasExplicitBilling={hasExplicitBilling}
          onSelectBand={selectBand}
          onChangeBillingCycle={setUserBillingCycle}
        />
        <TrialLifecycleStrip />

        {detailed ? (
          <>
            <SharedFeaturesMatrix />
            <RevenueBandsTable
              signupUrl={signupUrl}
              selectedBandId={selectedBand.id}
              billingCycle={billingCycle}
              onSelectBand={selectBand}
            />
          </>
        ) : (
          <CompactIncludedStrip />
        )}

        <ThreePlCalloutCard signupUrl={signupUrl} />
      </div>
    </section>
  );
}
