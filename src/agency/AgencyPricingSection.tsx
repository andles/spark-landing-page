import { useState, useSyncExternalStore } from 'react';
import { ArrowRight, ArrowUpRight, Check, Network, Sparkles } from 'lucide-react';
import ScrollReveal, { RevealItem } from './ScrollReveal';
import {
  DEFAULT_PAID_BAND_ID,
  freeRevenueBand,
  includedFeatureGroups,
  paidRevenueBands,
  revenueBands,
  threePlCallout,
  type RevenueBandId,
} from './pricingData';
import { buildBandCtaHref, useCtaLinks, withSignupIntent } from './ctaLinks';

const HOME_PRICING_CTA_OPTIONS = { source: 'home_pricing' } as const;
const PRICING_PAGE_CTA_OPTIONS = { source: 'pricing_page' } as const;

function FreeTierCard({ signupUrl }: { signupUrl: string }) {
  const href = buildBandCtaHref(freeRevenueBand, signupUrl);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[26px] border border-white/[0.09] bg-[#0a0d14] p-6 transition-all duration-300 hover:border-cyan-300/30 hover:bg-[#0d111a] sm:p-7">
      <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-cyan-400/[0.09] blur-[70px] transition-opacity duration-300 opacity-60 group-hover:opacity-100" />
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-300 to-cyan-500" />

      <div className="relative flex items-center justify-between gap-3">
        <span className="rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-200">
          {freeRevenueBand.label} revenue
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/40">
          No card required
        </span>
      </div>

      <div className="relative mt-6">
        <h3 className="text-xl font-semibold tracking-[-0.015em] text-white/95">Free</h3>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="font-mono text-[2.85rem] font-bold tracking-[-0.05em] text-white">
            {freeRevenueBand.price}
          </span>
          <span className="text-sm text-white/45">{freeRevenueBand.period}</span>
        </div>
        <p
          className="mt-4 text-[1.55rem] leading-[1.08] tracking-[-0.03em] text-white"
          style={{ fontFamily: "'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', Georgia, serif" }}
        >
          Every feature, free while you grow
        </p>
        <p className="mt-3 text-sm leading-6 text-[#8f98a9]">
          For brands under $250K in annual revenue. Run the full inventory platform with a starter monthly Sparki allowance.
        </p>
      </div>

      <div className="mt-5 grid grid-cols-3 overflow-hidden rounded-2xl border border-white/[0.07] bg-black/25">
        <div className="min-w-0 border-r border-white/[0.07] px-3 py-3">
          <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/35">Users</p>
          <p className="mt-1 text-[13px] font-semibold text-white/90">Unlimited</p>
        </div>
        <div className="min-w-0 border-r border-white/[0.07] px-3 py-3">
          <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/35">SKUs & sites</p>
          <p className="mt-1 text-[13px] font-semibold text-white/90">Unlimited</p>
        </div>
        <div className="min-w-0 px-3 py-3">
          <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/35">Sparki AI</p>
          <p className="mt-1 text-[13px] font-semibold text-cyan-200">Limited</p>
        </div>
      </div>

      <ul className="mt-6 flex-1 space-y-2.5">
        {[
          'All forecasting, purchasing, warehousing, and BOM features',
          'Unlimited users, SKUs, suppliers, and warehouses',
          'Limited monthly Sparki AI allowance in app',
          'Move to $99/mo only after crossing $250K revenue',
        ].map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-[13px] leading-5 text-[#b8bfcc]">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-200">
              <Check className="h-2.5 w-2.5" strokeWidth={2.5} aria-hidden="true" />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 border-t border-white/[0.07] pt-5">
        <p className="mb-3 text-center text-xs leading-5 text-cyan-200/80">
          {freeRevenueBand.trialLabel}
        </p>
        <a
          href={href}
          data-plan={freeRevenueBand.signupPlan}
          data-revenue-band={freeRevenueBand.id}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-cyan-300/25 px-4 text-center text-sm font-semibold text-white transition-all duration-300 hover:border-cyan-200/55 hover:bg-cyan-300/[0.09]"
        >
          {freeRevenueBand.ctaLabel}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}

function PaidRevenueCard({
  signupUrl,
  selectedBandId,
  onSelectBand,
}: {
  signupUrl: string;
  selectedBandId: RevenueBandId;
  onSelectBand: (bandId: RevenueBandId) => void;
}) {
  const selectedBand =
    paidRevenueBands.find((band) => band.id === selectedBandId) ?? paidRevenueBands[1];
  const href = buildBandCtaHref(selectedBand, signupUrl);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[26px] border border-lime-200/45 bg-[#10160f] p-6 shadow-[0_22px_80px_rgba(163,230,53,0.09)] sm:p-7">
      <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-lime-300/[0.11] blur-[80px] transition-opacity duration-300 opacity-75 group-hover:opacity-100" />
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-lime-300 to-emerald-400" />

      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <span className="rounded-full border border-lime-300/25 bg-lime-300/[0.09] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-lime-200">
          Scaled by annual revenue
        </span>
        {selectedBand.popular ? (
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-lime-200">
            Most popular band
          </span>
        ) : (
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">
            Month-to-month · Cancel anytime
          </span>
        )}
      </div>

      <div className="relative mt-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/50">
          Select trailing 12-month revenue
        </p>
        <div
          role="group"
          aria-label="Annual revenue band"
          className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-2xl border border-white/[0.09] bg-black/35 p-1.5 sm:grid-cols-6"
        >
          {paidRevenueBands.map((band) => {
            const active = band.id === selectedBand.id;
            return (
              <button
                key={band.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectBand(band.id)}
                className={`rounded-xl px-2 py-2.5 text-center font-mono text-[11px] transition-all duration-200 ${
                  active
                    ? 'bg-lime-300 font-semibold text-[#071009] shadow-[0_6px_20px_rgba(163,230,53,0.25)]'
                    : 'text-[#b8bfcc] hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                {band.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative mt-6 flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-lime-200/85">
            For {selectedBand.label} annual revenue
          </p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-[2.85rem] font-bold tracking-[-0.05em] text-white">
              {selectedBand.price}
            </span>
            {selectedBand.period && (
              <span className="text-sm text-white/55">{selectedBand.period}</span>
            )}
          </div>
          <p className="mt-1 text-xs text-white/45">
            {selectedBand.ctaKind === 'contact'
              ? 'Custom agreement for high-volume brands'
              : 'Billed monthly · Adjust band or cancel anytime'}
          </p>
        </div>

        <p
          className="max-w-[260px] text-[1.4rem] leading-[1.1] tracking-[-0.03em] text-white sm:text-right"
          style={{ fontFamily: "'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', Georgia, serif" }}
        >
          Full Sparki AI, built for your volume
        </p>
      </div>

      <div className="relative mt-5 grid grid-cols-3 overflow-hidden rounded-2xl border border-white/[0.08] bg-black/25">
        <div className="min-w-0 border-r border-white/[0.08] px-3 py-3">
          <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/35">Users</p>
          <p className="mt-1 text-[13px] font-semibold text-white/95">Unlimited</p>
        </div>
        <div className="min-w-0 border-r border-white/[0.08] px-3 py-3">
          <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/35">SKUs & sites</p>
          <p className="mt-1 text-[13px] font-semibold text-white/95">Unlimited</p>
        </div>
        <div className="min-w-0 px-3 py-3">
          <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-white/35">Sparki AI</p>
          <p className="mt-1 inline-flex items-center gap-1 text-[13px] font-semibold text-lime-200">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Full + SMS
          </p>
        </div>
      </div>

      <ul className="relative mt-6 flex-1 space-y-2.5">
        {[
          'Every Spark feature unlocked with zero module add-ons',
          'Full Sparki AI usage, automation rules, and Text with Sparki by SMS',
          'Unlimited users, SKUs, suppliers, warehouses, and channels',
          `${selectedBand.onboarding} · ${selectedBand.support} support`,
        ].map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-[13px] leading-5 text-[#c8d0dc]">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-lime-300/25 bg-lime-300/[0.09] text-lime-200">
              <Check className="h-2.5 w-2.5" strokeWidth={2.5} aria-hidden="true" />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <div className="relative mt-6 border-t border-white/[0.08] pt-5">
        <p className="mb-3 text-center text-xs font-semibold leading-5 text-lime-200">
          {selectedBand.trialLabel}
        </p>
        <a
          href={href}
          data-plan={selectedBand.signupPlan}
          data-revenue-band={selectedBand.id}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-lime-200 bg-lime-300 px-5 text-center text-sm font-semibold text-[#071009] transition-all duration-300 hover:bg-lime-200"
        >
          {selectedBand.ctaLabel}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </article>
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
            No feature gates and no paid add-on modules. The only difference on Free (under $250K revenue) is a limited monthly Sparki allowance.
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
  onSelectBand,
}: {
  signupUrl: string;
  selectedBandId: RevenueBandId;
  onSelectBand: (bandId: RevenueBandId) => void;
}) {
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
            Monthly pricing matched to trailing 12-month revenue. Unlimited users, SKUs, suppliers, and warehouses on every row.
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
                  Monthly price
                </th>
                <th className="px-4 py-4 font-mono text-[10px] uppercase tracking-[0.15em] text-white/45">
                  Users & SKUs
                </th>
                <th className="px-4 py-4 font-mono text-[10px] uppercase tracking-[0.15em] text-white/45">
                  Sparki AI
                </th>
                <th className="px-4 py-4 font-mono text-[10px] uppercase tracking-[0.15em] text-white/45">
                  Onboarding & support
                </th>
                <th className="px-4 py-4 text-right font-mono text-[10px] uppercase tracking-[0.15em] text-white/45">
                  Start
                </th>
              </tr>
            </thead>
            <tbody>
              {revenueBands.map((band) => {
                const href = buildBandCtaHref(band, signupUrl);
                const isSelectedPaid = band.id === selectedBandId;
                return (
                  <tr
                    key={band.id}
                    onClick={!band.isFree ? () => onSelectBand(band.id) : undefined}
                    className={`border-b border-white/[0.055] last:border-0 transition-colors ${
                      !band.isFree ? 'cursor-pointer hover:bg-white/[0.03]' : ''
                    } ${
                      isSelectedPaid ? 'bg-lime-300/[0.07]' : band.popular ? 'bg-lime-300/[0.03]' : ''
                    }`}
                  >
                    <th className="sticky left-0 z-10 bg-[#090c13] px-5 py-4 text-sm font-semibold text-white">
                      <span>{band.label}</span>
                      {band.popular && (
                        <span className="ml-2 rounded-full border border-lime-300/30 bg-lime-300/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-lime-200">
                          Popular
                        </span>
                      )}
                    </th>
                    <td className="px-4 py-4 font-mono text-sm font-bold text-white">
                      {band.price}
                      {band.period && <span className="font-normal text-white/45">{band.period}</span>}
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
                        onClick={(event) => event.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-cyan-300/45 hover:text-cyan-200"
                      >
                        {band.isFree ? 'Start free' : band.ctaKind === 'contact' ? 'Contact' : '14-day trial'}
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
  const { signupUrl } = useCtaLinks(detailed ? PRICING_PAGE_CTA_OPTIONS : HOME_PRICING_CTA_OPTIONS);
  const [userSelectedBandId, setUserSelectedBandId] = useState<RevenueBandId | null>(null);
  const search = useSyncExternalStore(subscribeToSearch, getClientSearch, getServerSearch);
  const params = new URLSearchParams(search);
  const requested = params.get('revenue_band') ?? params.get('plan');
  const urlMatchedBand = paidRevenueBands.find(
    (band) => band.id === requested || band.signupPlan === requested,
  );
  const selectedBandId = userSelectedBandId ?? urlMatchedBand?.id ?? DEFAULT_PAID_BAND_ID;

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
            Free under $250K · Revenue-based plans above $250K
          </h2>
        ) : (
          <ScrollReveal className="mx-auto max-w-4xl text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.23em] text-cyan-300">
              One product · Priced by revenue
            </p>
            <h2 className="mt-5 text-4xl font-bold leading-[1.02] tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
              {'Free under $250K. '}
              <span
                className="block bg-gradient-to-r from-lime-200 via-cyan-200 to-violet-300 bg-clip-text text-transparent sm:inline"
                style={{ fontFamily: "'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', Georgia, serif", fontStyle: 'italic', fontWeight: 400 }}
              >
                Every feature on every plan.
              </span>
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#9aa3b2] sm:text-lg">
              No seat fees, SKU caps, order blocks, or feature gates. Start free under $250K annual revenue with a starter Sparki allowance, then scale month to month with your business.
            </p>
          </ScrollReveal>
        )}

        {detailed ? (
          <div className="mx-auto mt-6 grid max-w-[1180px] gap-5 lg:grid-cols-[0.82fr_1.18fr] lg:items-stretch">
            <FreeTierCard signupUrl={signupUrl} />
            <PaidRevenueCard
              signupUrl={signupUrl}
              selectedBandId={selectedBandId}
              onSelectBand={setUserSelectedBandId}
            />
          </div>
        ) : (
          <ScrollReveal
            staggerChildren={90}
            className="mx-auto mt-12 grid max-w-[1180px] gap-5 lg:grid-cols-[0.82fr_1.18fr] lg:items-stretch"
          >
            <RevealItem index={0}>
              <FreeTierCard signupUrl={signupUrl} />
            </RevealItem>
            <RevealItem index={1}>
              <PaidRevenueCard
                signupUrl={signupUrl}
                selectedBandId={selectedBandId}
                onSelectBand={setUserSelectedBandId}
              />
            </RevealItem>
          </ScrollReveal>
        )}

        <SharedFeaturesMatrix />
        {detailed && (
          <RevenueBandsTable
            signupUrl={signupUrl}
            selectedBandId={selectedBandId}
            onSelectBand={setUserSelectedBandId}
          />
        )}
        <ThreePlCalloutCard signupUrl={signupUrl} />
      </div>
    </section>
  );
}
