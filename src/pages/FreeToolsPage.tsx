import { ArrowUpRight, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal, { RevealItem } from '../agency/ScrollReveal';
import { calculatorCount, freeToolGroups, freeTools, templateCount } from '../content/freeTools';

export function FreeToolsPage() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <section className="relative overflow-hidden px-6 pb-14 pt-28 md:px-8 lg:pb-16 lg:pt-32">
          <div className="absolute inset-0 dot-grid opacity-30" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_70%_5%,rgba(6,182,212,0.12),transparent_65%)]" />
          <div className="relative z-10 mx-auto max-w-[1180px]">
            <ScrollReveal>
              <Link to="/" className="text-sm text-[#8b95a8] transition-colors hover:text-white">Spark Inventory /</Link>
              <div className="mt-7 inline-flex items-center gap-2.5 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-sm text-cyan-200">
                <Wrench className="h-4 w-4" aria-hidden="true" /> Free, no sign-up needed
              </div>
              <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">Free inventory tools</h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                {calculatorCount} inventory calculators and {templateCount} templates for reordering, costing, counting and paperwork. Each one shows the formula and works in your browser.
              </p>
            </ScrollReveal>
          </div>
        </section>

        {freeToolGroups.map(({ group, title, blurb }) => {
          const tools = freeTools.filter((tool) => tool.group === group);
          return (
            <section key={group} className="border-t border-white/[0.06] px-6 py-14 md:px-8 lg:py-16">
              <div className="mx-auto max-w-[1180px]">
                <ScrollReveal>
                  <h2 className="text-2xl font-semibold text-white sm:text-3xl">{title}</h2>
                  <p className="mt-2 text-sm leading-6 text-[#8b95a8]">{blurb}</p>
                </ScrollReveal>
                <ScrollReveal staggerChildren={40} className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {tools.map((tool, index) => (
                    <RevealItem key={tool.href} index={index}>
                      <Link
                        to={tool.href}
                        className="group flex h-full items-start justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 transition-colors hover:border-cyan-300/30 hover:bg-white/[0.04]"
                      >
                        <span>
                          <span className="block text-base font-semibold text-[#e8ebf0] transition-colors group-hover:text-cyan-200">{tool.label}</span>
                          <span className="mt-1.5 block text-sm leading-6 text-white/45">{tool.description}</span>
                        </span>
                        <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-white/25 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-300" aria-hidden="true" />
                      </Link>
                    </RevealItem>
                  ))}
                </ScrollReveal>
              </div>
            </section>
          );
        })}

        <section className="border-t border-white/[0.06] px-6 py-14 md:px-8 lg:py-16">
          <div className="mx-auto max-w-[1180px] rounded-3xl border border-cyan-300/15 bg-cyan-300/[0.04] p-8 sm:p-10">
            <h2 className="text-2xl font-semibold text-white">Stop recalculating by hand</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#b8bfcc] sm:text-base">
              Spark keeps reorder points, safety stock and purchase orders up to date from your own sales history, for every SKU and location.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/features/" className="inline-flex items-center rounded-full bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-[#06080d] transition-colors hover:bg-cyan-300">See how Spark works</Link>
              <Link to="/pricing/" className="inline-flex items-center rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-white/30">Pricing</Link>
            </div>
          </div>
        </section>
      </main>
      <AgencyFooter />
    </div>
  );
}
