import { ArrowRight, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";
import ScrollReveal from "./ScrollReveal";

// Controlled test from the stockout study (spark-monorepo benchmarks/demandiq,
// run FRNLT-hidden-v1, doc 28 Part A, A2): 20,989 fully in-stock 30-day windows
// with ~20% of demand removed, by a real stockout pattern (M1) or a sell-out
// (M2). "Still missing" is the estimator's absolute bias under M1 and M2:
// E0 20.2 / 20.1, E1 (day rule) 17.7 / 20.1, E3 (hour profile, the method the
// product uses when the tenant's hour profile can weigh hours) 0.6 / 7.2.
// Rounded outward to whole percents. Keep the time-stamp qualifier with it.
const rows = [
  { label: "No correction", missing: "20%", width: 100, spark: false },
  { label: "Day-level correction", missing: "18–20%", width: 95, spark: false },
  { label: "Demand ESP hour-level correction", missing: "1–7%", width: 20, spark: true },
];

export default function StockoutCorrectionProof() {
  return (
    <section aria-labelledby="stockout-proof" className="bg-[#06080d] px-6 pb-14 lg:pb-20">
      <ScrollReveal className="mx-auto max-w-[1100px] rounded-3xl border border-white/[0.08] bg-gradient-to-br from-white/[0.05] to-white/[0.02] p-6 sm:p-10">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">
              <EyeOff className="h-4 w-4" aria-hidden="true" /> Hidden demand
            </p>
            <h2 id="stockout-proof" className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Stockouts hide demand. Your sales history never sees it.
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#b8bfcc] sm:text-base">
              Most stockouts start after the day’s first sale, so the day still looks normal in your sales. Forecast from those sales and you order too little, then run out again. Demand ESP reads when each item was actually on the shelf and puts the missing demand back.
            </p>
            <Link
              to="/research/stockouts-hidden-demand/"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-200 hover:text-cyan-100"
            >
              Read the research <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <figure>
            <figcaption className="text-sm font-semibold text-white">Demand still missing after each approach</figcaption>
            <div className="mt-5 space-y-4">
              {rows.map(({ label, missing, width, spark }) => (
                <div key={label}>
                  <div className="flex items-baseline justify-between gap-4 text-sm">
                    <span className={spark ? "font-semibold text-white" : "text-[#b8bfcc]"}>{label}</span>
                    <span className={spark ? "whitespace-nowrap text-2xl font-bold text-cyan-300" : "whitespace-nowrap text-lg font-semibold text-white/80"}>{missing}</span>
                  </div>
                  <div className="mt-2 h-3 rounded-full bg-white/[0.06]">
                    <div
                      className={spark ? "h-3 rounded-full bg-gradient-to-r from-cyan-400 to-violet-400" : "h-3 rounded-full bg-white/25"}
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-5 text-xs leading-5 text-[#a3adbd]">
              Controlled test on 7.9 million store-product days of public grocery data (FreshRetailNet-LT): about 20% of demand removed by real stockout patterns or a sell-out, then each approach asked to put it back. Demand ESP corrects hour by hour when your sales and stock movements are time-stamped; otherwise it uses a day-level correction. Not a customer result.
            </p>
          </figure>
        </div>
      </ScrollReveal>
    </section>
  );
}
