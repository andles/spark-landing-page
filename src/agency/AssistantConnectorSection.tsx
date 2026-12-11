import { Check, MessageSquare } from "lucide-react";
import ScrollReveal from "./ScrollReveal";
import { CHATGPT_PLUGIN_URL, SPARK_MCP_URL, assistantPrompts } from "../content/aiAssistants";

// The homepage call to action for the Spark connector in ChatGPT and Claude.
//
// Why it sits high on the homepage (checked 2026-12-01): most of Spark's real
// product sign-ups start in ChatGPT or Claude, and the connector sign-up fixes
// are live in production. Before this section the homepage only had one line of
// small text pointing at /chatgpt-inventory-management/.
//
// Clicks are counted by AnalyticsTracker without extra wiring: the ChatGPT
// button is an assistant_install_clicked (chatgpt), the Claude button jumps to
// #claude on the assistant page (assistant_install_clicked, claude), and copying
// the server URL below is an mcp_url_copied.

const facts = ["Free under $250K revenue", "No credit card", "You approve every change"];

export default function AssistantConnectorSection() {
  return (
    <section id="use-spark-in-chatgpt-claude" aria-labelledby="assistant-connector-heading" className="relative overflow-hidden bg-[#06080d] px-6 pb-16 md:px-8 lg:pb-24">
      <div className="mx-auto max-w-[1100px]">
        <ScrollReveal>
          <div className="relative overflow-hidden rounded-[28px] border border-emerald-400/20 bg-gradient-to-br from-emerald-400/[0.07] via-cyan-400/[0.04] to-violet-400/[0.06] p-5 sm:p-10">
            <div className="absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-emerald-300/70 to-transparent" />
            <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-4 py-2 text-sm text-emerald-200">
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  Works inside ChatGPT and Claude
                </div>
                <h2
                  id="assistant-connector-heading"
                  className="mt-5 text-3xl font-bold leading-[1.1] tracking-tight text-white md:text-4xl"
                  style={{ fontFamily: "var(--font-display, 'Inter', sans-serif)" }}
                >
                  Use Spark in ChatGPT or Claude
                </h2>
                <p className="mt-4 max-w-xl text-base leading-7 text-[#b8bfcc]">
                  Ask what is running low and what to reorder, right in your chat. Spark answers from your own sales, stock and supplier data, then drafts the purchase orders you approve.
                </p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <a
                    href={CHATGPT_PLUGIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 px-8 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
                  >
                    Add to ChatGPT
                  </a>
                  <a
                    href="/chatgpt-inventory-management/#claude"
                    className="inline-flex h-12 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-8 text-sm font-semibold text-white transition-colors hover:bg-white/[0.08]"
                  >
                    Connect Claude
                  </a>
                </div>
                <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#c9d1dc]">
                  {facts.map((fact) => (
                    <li key={fact} className="inline-flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                      {fact}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs leading-5 text-white/50">
                  New to Spark? You create your free account in the browser when you first connect.{" "}
                  <a href="/chatgpt-inventory-management/" className="text-cyan-300 underline-offset-4 hover:underline">See how it works</a>
                </p>
              </div>

              <div className="min-w-0 rounded-2xl border border-white/[0.08] bg-[#090d15]/90 p-4 sm:p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-emerald-300">Try asking</p>
                <ul className="mt-4 space-y-3">
                  {assistantPrompts.map((prompt) => (
                    <li key={prompt} className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 text-sm leading-6 text-[#e3e6ed]">
                      “{prompt}”
                    </li>
                  ))}
                </ul>
                <div className="mt-5 border-t border-white/[0.07] pt-4">
                  <p className="text-xs text-[#8b95a8]">Claude custom connector URL</p>
                  <pre className="mt-2 overflow-x-auto rounded-lg border border-white/[0.08] bg-[#06080d] px-3 py-2 text-xs text-cyan-200 sm:text-sm" aria-label="Spark MCP server URL"><code>{SPARK_MCP_URL}</code></pre>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
