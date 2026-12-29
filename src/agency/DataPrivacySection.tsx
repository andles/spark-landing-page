import { Link } from "react-router-dom";
import { ArrowRight, Check, X } from "lucide-react";
import ScrollReveal from "./ScrollReveal";
import { sparkDoes, sparkNever } from "../content/dataPrivacy";

export default function DataPrivacySection() {
  return (
    <section id="data-privacy" aria-labelledby="data-privacy-heading" className="bg-[#06080d] px-6 py-20 md:px-8 lg:py-28">
      <div className="mx-auto max-w-[1100px]">
        <ScrollReveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-300">Security and privacy</p>
            <h2 id="data-privacy-heading" className="mt-4 text-3xl font-bold tracking-tight text-[#f0f2f5] sm:text-4xl">
              What happens to your data
            </h2>
            <p className="mt-4 text-base leading-7 text-[#b8bfcc] sm:text-lg">
              Spark holds customer names, addresses, and order history so it can run your inventory. Here is what it does with them, and what it never does.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-emerald-400/25 bg-white/[0.02] p-7">
            <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-emerald-300">Spark does</h3>
            <ul className="mt-5 space-y-4">
              {sparkDoes.map((item) => (
                <li key={item} className="flex gap-3 text-[15px] leading-6 text-[#f0f2f5]">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-rose-400/25 bg-white/[0.02] p-7">
            <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-rose-300">Spark never</h3>
            <ul className="mt-5 space-y-4">
              {sparkNever.map((item) => (
                <li key={item} className="flex gap-3 text-[15px] leading-6 text-[#f0f2f5]">
                  <X className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm">
          <Link to="/security/" className="inline-flex min-h-11 items-center gap-2 font-semibold text-cyan-300 hover:text-cyan-200">
            How Spark protects your data <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/privacy-policy/" className="inline-flex min-h-11 items-center text-[#b8bfcc] hover:text-white">
            Read the privacy policy
          </Link>
        </div>
      </div>
    </section>
  );
}
