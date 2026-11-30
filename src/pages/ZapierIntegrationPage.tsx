import { ArrowRight, KeyRound, ListChecks, Repeat, ShieldCheck, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import ScrollReveal from '../agency/ScrollReveal';
import { zapierActions, zapierFaqs, zapierSearches, zapierTriggers } from '../content/zapier';

// Public documentation for the Spark Inventory Zapier integration. Zapier's
// directory review asks for a public page describing the API the app calls.
// Every statement here mirrors spark-monorepo docs/zapier.md and zapier-app/;
// keep them in step when the app changes.

function ItemTable({ title, rows }: { title: string; rows: readonly { name: string; what: string; access: string }[] }) {
  return (
    <div className="overflow-x-auto rounded-3xl border border-white/[0.08] bg-[#090d15]">
      <table className="w-full min-w-[520px] table-fixed text-left text-sm">
        <caption className="px-5 pt-5 text-left text-base font-semibold text-white">{title}</caption>
        <colgroup><col className="w-[24%]" /><col className="w-[56%]" /><col className="w-[20%]" /></colgroup>
        <thead className="border-b border-white/[0.08] text-xs uppercase tracking-[0.12em] text-white/45">
          <tr><th scope="col" className="px-5 py-3 font-medium">Name</th><th scope="col" className="px-5 py-3 font-medium">What it does</th><th scope="col" className="px-5 py-3 font-medium">Access needed</th></tr>
        </thead>
        <tbody className="divide-y divide-white/[0.06] text-white/75">
          {rows.map((row) => (
            <tr key={row.name}>
              <td className="px-5 py-3 font-semibold text-white">{row.name}</td>
              <td className="px-5 py-3 leading-6">{row.what}</td>
              <td className="px-5 py-3 font-mono text-xs">{row.access}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const steps = [
  { Icon: Zap, title: 'Choose Spark Inventory in Zapier', body: 'In the Zap editor, pick Spark Inventory as the trigger or action app and click Sign in.' },
  { Icon: KeyRound, title: 'Sign in to Spark', body: 'You land on Spark’s own sign-in and consent screen. A workspace admin picks the workspace and approves the connection.' },
  { Icon: ShieldCheck, title: 'Pick Read or Write', body: 'Read lets Zaps watch for new orders, receipts and reorder alerts. Write also lets them create orders, items and stock adjustments, with the capabilities you tick.' },
  { Icon: ListChecks, title: 'Build and test the Zap', body: 'Map fields from the other app, test the step, and turn the Zap on. The connection shows in Spark’s connected apps, where you can revoke it at any time.' },
];

export function ZapierIntegrationPage() {
  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <article>
          <header className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32">
            <div className="absolute inset-0 dot-grid opacity-25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_58%_at_50%_-5%,rgba(6,182,212,0.15),transparent_65%)]" />
            <ScrollReveal className="relative z-10 mx-auto max-w-[960px] text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-4 py-2 text-xs text-cyan-200">
                <Repeat className="h-4 w-4" aria-hidden="true" /> Integration guide
              </div>
              <h1 className="mt-7 text-4xl font-bold leading-[1.04] tracking-tight sm:text-6xl">Spark Inventory and Zapier</h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
                Connect Spark Inventory to thousands of apps without code. Send new sales orders to a spreadsheet, create orders from a form, post reorder alerts to your team chat, or keep items in step with another system.
              </p>
            </ScrollReveal>
          </header>

          <section className="px-6 pb-20 md:px-8 lg:pb-24">
            <div className="mx-auto max-w-[1120px]">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Connect Spark to Zapier</h2>
              <ol className="mt-8 grid gap-4 md:grid-cols-2">
                {steps.map(({ Icon, title, body }, index) => (
                  <li key={title} className="rounded-3xl border border-white/[0.08] bg-[#090d15] p-6">
                    <div className="flex items-center gap-3"><Icon className="h-5 w-5 text-cyan-300" aria-hidden="true" /><span className="font-mono text-xs text-white/45">Step {index + 1}</span></div>
                    <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#8b95a8]">{body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="border-y border-white/[0.06] bg-white/[0.015] px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto max-w-[1120px] space-y-6">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Triggers, actions and searches</h2>
              <p className="max-w-3xl text-sm leading-7 text-[#8b95a8]">Every action runs with the same checks as a person in the app: the connection’s access, the capabilities an admin granted, and your workspace’s own rules. Writes are recorded in Spark’s audit log as made by the Zapier connection.</p>
              <ItemTable title="Triggers" rows={zapierTriggers} />
              <ItemTable title="Actions" rows={zapierActions} />
              <ItemTable title="Searches" rows={zapierSearches} />
            </div>
          </section>

          <section className="px-6 py-20 md:px-8 lg:py-24">
            <div className="mx-auto grid max-w-[1120px] gap-12 lg:grid-cols-[0.65fr_1fr] lg:gap-20">
              <div>
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">How it works</h2>
                <p className="mt-5 text-sm leading-7 text-[#8b95a8]">Questions about a Zap? Email <a href="mailto:support@sparkinventory.com" className="font-semibold text-cyan-300 underline underline-offset-4 hover:text-white">support@sparkinventory.com</a> or see <Link to="/support/" className="font-semibold text-cyan-300 underline underline-offset-4 hover:text-white">Support</Link>.</p>
              </div>
              <div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {zapierFaqs.map((faq) => (
                  <details key={faq.question} className="group py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:content-none">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-300 transition-transform group-open:rotate-45">+</span></summary>
                    <p className="max-w-3xl pb-1 pr-10 pt-3 text-sm leading-7 text-[#8b95a8]">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          <footer className="border-t border-white/[0.06] px-6 py-20 text-center md:px-8">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">New to Spark Inventory?</h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-[#b8bfcc]">Forecast every SKU, see what to reorder, and connect the rest of your tools.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <a href="https://app.sparkinventory.com/sign-up" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-7 text-sm font-semibold">Start Free <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
              <Link to="/integrations/" className="inline-flex h-12 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-7 text-sm font-semibold hover:bg-white/[0.08]">All integrations</Link>
            </div>
          </footer>
        </article>
      </main>
      <AgencyFooter />
    </div>
  );
}
