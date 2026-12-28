import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

// A short sign-up prompt placed right under a free tool or template, where the
// visitor has just used it. Tool pages draw engaged Google visits, but almost
// nobody scrolls to the closing call-to-action, so this one sits next to the work.
export default function ToolNextStep({ text }: { text: string }) {
  return (
    <aside className="px-6 pb-16 md:px-8 lg:pb-20 print:hidden" aria-label="Spark Inventory">
      <div className="mx-auto flex max-w-[1120px] flex-col items-start gap-5 rounded-3xl border border-cyan-300/15 bg-cyan-300/[0.04] p-6 md:flex-row md:items-center md:justify-between">
        <p className="max-w-2xl text-sm leading-7 text-[#b8bfcc]">
          {text} <span className="text-white">Free under $150K revenue.</span>
        </p>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
          <a href="https://app.sparkinventory.com/sign-up" className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-6 text-sm font-semibold">
            Start Free <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <Link to="/chatgpt-inventory-management/" className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 text-sm font-semibold hover:bg-white/[0.08]">
            <Sparkles className="h-4 w-4" aria-hidden="true" /> Use it in ChatGPT or Claude
          </Link>
        </div>
      </div>
    </aside>
  );
}
