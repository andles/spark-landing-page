import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { CalendarDays, Check } from "lucide-react";
import FishbowlBookLink from "./FishbowlBookLink";
import { useCtaLinks, BOOKING_CTA, SIGNUP_CTA } from "./links";

export default function FishbowlHero() {
  const { signupUrl } = useCtaLinks();
  const { search } = useLocation();

  useLayoutEffect(() => {
    const hasCampaignContent = new URLSearchParams(search).has("utm_content");
    document.documentElement.dataset.fishbowlVariant = hasCampaignContent ? "campaign" : "organic";
  }, [search]);

  return (
    <section className="relative overflow-hidden bg-[#06080d]">
      <div className="absolute inset-0 bg-[#06080d]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_74%_56%_at_50%_-8%,rgba(6,182,212,0.15),transparent_64%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_48%_38%_at_82%_62%,rgba(139,92,246,0.10),transparent_62%)]" />
      <div className="absolute inset-0 dot-grid opacity-70" />
      <div className="absolute inset-0 noise" />

      <div className="relative z-10 mx-auto w-full max-w-[1180px] px-5 pb-12 pt-24 sm:px-6 sm:pt-28 md:px-8 lg:px-12">
        <div className="mx-auto max-w-4xl text-center">
          <div className="animate-fade-up inline-flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-white/[0.045] px-3.5 py-1.5 text-xs text-[#b8bfcc] backdrop-blur-xl sm:px-4 sm:py-2 sm:text-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
            </span>
            For teams running Fishbowl Inventory
          </div>

          <h1 className="animate-fade-up delay-100 mt-4 text-[2.35rem] font-bold leading-[1.02] tracking-[-0.035em] sm:mt-5 sm:text-5xl lg:text-[4.35rem]">
            <span data-fishbowl-variant-copy="organic">
              <span className="text-[#f4f6f9]">Fishbowl Alternatives</span>
              <span className="mt-1 block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
                and the one that forecasts every SKU and drafts the buy
              </span>
            </span>
            <span data-fishbowl-variant-copy="campaign" data-nosnippet>
              <span className="text-[#f4f6f9]">Fishbowl Alternative, Live in Minutes.</span>
              <span className="mt-2 block text-balance bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-[1.85rem] leading-[1.1] text-transparent sm:text-4xl lg:text-[3.1rem]">
                Free until your Fishbowl Contract Ends
              </span>
            </span>
          </h1>

          <div data-fishbowl-variant-copy="organic">
            <h2 className="animate-fade-up delay-200 mx-auto mt-5 max-w-[710px] text-lg font-semibold leading-snug tracking-tight text-cyan-200 sm:mt-6 sm:text-2xl">
              Your Fishbowl backup. Your first Spark Inventory forecast.
            </h2>
            <p className="animate-fade-up delay-200 mx-auto mt-3 max-w-[710px] text-[0.86rem] leading-[1.55] text-[#afb7c5] sm:text-base sm:leading-7 lg:text-lg">
              Drop in your database backup. Use Sparki in app or your own AI assistant over MCP to map your data and prepare the import. You review and approve, then see what to order and when.
            </p>
            <p className="animate-fade-up delay-200 mx-auto mt-3 max-w-[710px] text-sm leading-6 text-[#d0d6e0] sm:text-base">
              Run alongside Fishbowl, free until your current contract ends.
            </p>
          </div>

          <p data-fishbowl-variant-copy="campaign" data-nosnippet className="animate-fade-up delay-200 mx-auto mt-5 max-w-[760px] text-base leading-relaxed text-cyan-200 sm:mt-6 sm:text-lg">
            Spark Inventory forecasts each product on its own pattern, seasonal, growing, steady, or sporadic, folds in what you know is coming, and grades its own confidence. Then it hands you the reorder points and draft POs.
          </p>

          <div className="animate-fade-up delay-300 mx-auto mt-5 grid max-w-[760px] gap-2.5 text-left sm:mt-6 sm:grid-cols-2">
            <a href="#migrate" className="group rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.06] px-4 py-3 transition hover:border-cyan-300/35 hover:bg-cyan-300/[0.1]">
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-cyan-300">How the move works</span>
              <strong className="mt-1 block text-sm font-semibold text-white">Backup in. Review the mapping. Approve the import.</strong>
              <span className="mt-1 block text-xs text-[#8f99a9]">Nothing is imported until you approve it.</span>
            </a>
            <a href="#offer" className="group rounded-2xl border border-violet-300/20 bg-violet-300/[0.06] px-4 py-3 transition hover:border-violet-300/35 hover:bg-violet-300/[0.1]">
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-violet-300">Fishbowl bridge</span>
              <strong className="mt-1 block text-sm font-semibold text-white">Run Spark free until your contract ends</strong>
              <span className="mt-1 block text-xs text-[#8f99a9]">Migration and onboarding are included.</span>
            </a>
          </div>
          <p className="animate-fade-up delay-300 mx-auto mt-2 text-[11px] text-white/40 sm:text-xs">
            Free under $250K annual revenue. Paid plans start at $149/month with every feature and unlimited users.
          </p>

          <div className="animate-fade-up delay-300 mt-5 flex flex-col justify-center gap-2.5 sm:mt-7 sm:flex-row sm:gap-3">
            <a href={signupUrl} className="inline-flex min-h-12 items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-7 text-sm font-semibold text-white shadow-[0_14px_50px_rgba(6,182,212,0.18)] transition duration-300 hover:scale-[1.02] hover:shadow-[0_18px_60px_rgba(139,92,246,0.24)] sm:text-base">
              {SIGNUP_CTA}
            </a>
            <FishbowlBookLink className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.045] px-7 text-sm font-semibold text-[#f0f2f5] backdrop-blur-xl transition duration-300 hover:scale-[1.02] hover:border-white/25 hover:bg-white/[0.075] sm:text-base">
              {BOOKING_CTA}
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
            </FishbowlBookLink>
          </div>

          <p className="animate-fade-up delay-300 mx-auto mt-3 max-w-md text-xs leading-5 text-[#9da7b8] sm:text-sm">
            Bring your backup. Choose Sparki or your AI over MCP. You approve the import.
          </p>

          <div className="animate-fade-up delay-300 mx-auto mt-5 hidden max-w-2xl items-center justify-center gap-5 text-xs text-[#8993a3] sm:flex">
            {["Fishbowl keeps running", "Database backup to forecast", "No commitment to compare"].map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
