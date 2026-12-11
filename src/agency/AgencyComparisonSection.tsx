import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import ScrollReveal from "./ScrollReveal";
import { useCtaLinks } from "./ctaLinks";

const HOME_COMPARISON_CTA_OPTIONS = { source: "home_why_upgrade" } as const;

const upgradePaths = [
  { label: "Moving from Fishbowl", to: "/fishbowl-alternative/" },
  { label: "Moving from Cin7", to: "/cin7-alternative/" },
  { label: "Moving from Zoho Inventory", to: "/zoho-inventory-alternative/" },
  { label: "Moving from inFlow", to: "/inflow-alternative/" },
  { label: "Moving from Linnworks", to: "/linnworks-alternative/" },
  { label: "Replacing Stocky", to: "/shopify-stocky-alternative/" },
] as const;

const linkClass =
  "inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-cyan-200 transition-colors hover:bg-white/[0.08]";

const rows = [
  {
    category: "Pricing",
    spark: "Free under $250K annual revenue, then simple monthly tiers by revenue with unlimited users, unlimited SKUs, and every feature included.",
    others: "Check user, SKU, warehouse, and connection limits, plus the cost of growing beyond them.",
  },
  {
    category: "Onboarding",
    spark: "Ask Sparki, or your own AI assistant over MCP, to inspect, map, validate, and verify your data with approval before import.",
    others: "Ask which import steps are assisted, what you must prepare, and whether onboarding costs extra.",
  },
  {
    category: "Forecasting",
    spark: "Demand ESP forecasts demand and recommends reorder timing and quantities for your review.",
    others: "Compare forecasting methods, seasonal demand support, refresh frequency, and visibility into the forecast.",
  },
  {
    category: "Who does the work",
    spark: "Spark Inventory drafts reorders, POs, and transfers. Your team just approves.",
    others: "Check whether recommendations become reviewable drafts or require manual re-entry.",
  },
  {
    category: "Integrations",
    spark: "Native connectors for Shopify, Amazon, QuickBooks, Stripe. Full REST API and MCP included.",
    others: "Confirm supported connectors, sync direction, API access, and any additional charges.",
  },
  {
    category: "B2B & Wholesale",
    spark: "Customer portals, vendor workflows, and B2B ordering built into the platform.",
    others: "Check whether customer portals and wholesale workflows are included or need other tools.",
  },
  {
    category: "Support",
    spark: "Sparki AI help on every plan, with guided onboarding and priority support on every paid plan (from $149/mo).",
    others: "Compare support channels, escalation options, onboarding help, and cancellation terms.",
  },
];

export default function AgencyComparisonSection() {
  const { signupUrl } = useCtaLinks(HOME_COMPARISON_CTA_OPTIONS);
  return (
    <section id="why-switch" className="scroll-mt-16 py-14 lg:py-20 bg-[#06080d] relative">
      <div className="absolute -top-[100px] right-[10%] w-[800px] h-[800px] bg-[radial-gradient(circle,rgba(139,92,246,0.06),transparent_60%)] pointer-events-none" />

      <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-8 lg:px-12">
        <ScrollReveal className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2.5 rounded-full glass px-4 py-1.5 text-sm text-[#b8bfcc] mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
            </span>
            Why teams upgrade to Spark Inventory
          </div>
          <h2
            className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight"
            style={{ fontFamily: "var(--font-display, 'Inter', sans-serif)" }}
          >
            <span className="text-white">Upgrading from Fishbowl, Cin7, </span>
            <span className="bg-gradient-to-r from-cyan-400 to-violet-500 bg-clip-text text-transparent">or a spreadsheet?</span>
          </h2>
          <p className="mt-5 text-base leading-7 text-[#b8bfcc]">
            Bring your exports or database backup. Sparki in app, or your own AI assistant over MCP, maps and validates the data, and nothing is imported until you approve it.
          </p>
          <nav aria-label="Upgrade paths" className="mt-6 flex flex-wrap justify-center gap-2">
            {upgradePaths.map((path) => (
              <Link key={path.to} to={path.to} className={linkClass}>
                {path.label} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ))}
            {/* Same-page section, so a plain hash link scrolls without a route change. */}
            <a href="#agentic-onboarding" className={linkClass}>
              Moving from spreadsheets <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </nav>
        </ScrollReveal>

        <ScrollReveal>
          {/* Desktop table */}
          <div className="hidden md:block rounded-2xl overflow-hidden border border-white/[0.08] bg-[#0c1019]">
            {/* Header */}
            <div className="grid grid-cols-[200px_1fr_1fr] border-b border-white/[0.08] bg-white/[0.02]">
              <div className="px-6 py-4" />
              <div className="px-6 py-4 border-l border-white/[0.06]">
                <div className="flex items-center gap-2.5">
                  <img src="/spark-logo-light.png" alt="Spark Inventory" width="514" height="70" decoding="async" className="w-[220px] max-w-full h-auto" />
                </div>
              </div>
              <div className="px-6 py-4 border-l border-white/[0.06]">
                <span className="text-sm font-semibold text-[#8b95a8]">What to compare</span>
              </div>
            </div>

            {/* Rows */}
            {rows.map((row, i) => (
              <div
                key={row.category}
                className={`grid grid-cols-[200px_1fr_1fr] border-b border-white/[0.04] last:border-0 transition-colors duration-200 hover:bg-white/[0.015] ${
                  i % 2 === 1 ? "bg-white/[0.01]" : ""
                }`}
              >
                <div className="px-6 py-5 flex items-start pt-5">
                  <span className="text-sm font-semibold text-cyan-400">{row.category}</span>
                </div>
                <div className="px-6 py-5 border-l border-white/[0.04]">
                  <p className="text-sm text-[#b8bfcc] leading-relaxed">{row.spark}</p>
                </div>
                <div className="px-6 py-5 border-l border-white/[0.04]">
                  <p className="text-sm text-[#8b95a8] leading-relaxed">{row.others}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {rows.map((row) => (
              <div key={row.category} className="rounded-xl border border-white/[0.06] bg-[#0c1019] p-4">
                <div className="text-sm font-semibold text-cyan-400 mb-3">{row.category}</div>
                <div className="space-y-3">
                  <div>
                    <div className="text-[10px] text-white/40 uppercase tracking-wider font-mono mb-1">Spark Inventory</div>
                    <p className="text-sm text-[#b8bfcc] leading-relaxed">{row.spark}</p>
                  </div>
                  <div className="border-t border-white/[0.04] pt-3">
                    <div className="text-[10px] text-white/40 uppercase tracking-wider font-mono mb-1">What to compare</div>
                    <p className="text-sm text-[#8b95a8] leading-relaxed">{row.others}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>

        <div className="mt-10 text-center">
          <a
            href={signupUrl}
            className="inline-flex items-center h-[46px] px-8 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 text-white text-sm font-semibold hover:scale-[1.02] transition-all duration-300"
          >
            Start Free
          </a>
        </div>
      </div>
    </section>
  );
}
