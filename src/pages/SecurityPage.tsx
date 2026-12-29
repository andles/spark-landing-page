import { ArrowRight, Check, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import { useCtaLinks } from '../agency/ctaLinks';
import { sparkDoes, sparkNever } from '../content/dataPrivacy';

// Plain-English summary of the Privacy Policy. Keep every statement here
// backed by src/pages/PrivacyPolicyPage.tsx; do not add certifications or
// audit claims without documented evidence.

const highlights = [
  ['Never sold', 'Your workspace data and your customers’ personal information are not sold or given to advertising partners.'],
  ['Never used to train AI', 'Your data is not used to train AI foundation models. By default, email addresses and phone numbers Spark recognizes are masked before text goes to an AI provider.'],
  ['Encrypted and access controlled', 'TLS in transit, encryption at rest, role-based access, and audit logging.'],
] as const;

const dataRows = [
  ['Workspace data (items, orders, customers, suppliers)', 'Run inventory, forecasts, purchasing, and fulfillment for you', 'While your account is active; deleted within 30 days after you delete it, except records we must keep for legal, tax, or audit reasons. Encrypted backups roll off within 35 days after that'],
  ['Order emails (only if you turn on order capture)', 'Turn customer and supplier emails into order updates', 'Email content is removed automatically 90 days after it arrives. Supplier PDFs saved with a purchase order stay with that order'],
  ['Barcode camera', 'Read barcodes on your device', 'Camera frames are never stored or sent. Only the decoded barcode value is used'],
  ['Account email', 'Sign-in, security alerts, and support', 'While your account is active'],
] as const;

const processors = [
  ['AI processing (OpenAI and Anthropic)', 'Sparki chat, order emails, supplier documents, file imports, and other AI features. Email addresses and phone numbers Spark recognizes in text are masked by default. Customer and supplier names are sent as written, unless your workspace has imported Amazon orders. Documents and attachments are not masked.'],
  ['Text messages (Twilio)', 'Your mobile number, only to deliver the texts you opted into.'],
  ['Usage analytics (PostHog)', 'To understand how Spark is used. When analytics cookies are allowed, this includes recordings of some app pages with the text shown on them. You can opt out.'],
  ['Hosting, email delivery, notifications, and error monitoring', 'To keep Spark running. These providers may only use your data to perform services for us.'],
  ['An AI assistant you connect', 'Only the information you authorize. You can revoke access at any time.'],
] as const;

const controls = [
  'Disconnect Gmail and Spark revokes access with Google and deletes the stored tokens immediately',
  'Revoke a connected AI assistant from AI Assistants settings',
  'Opt out of analytics and advertising cookies with Your Privacy Choices; we honor Global Privacy Control',
  'Turn AI masking on or off in Settings. It always stays on if you have imported Amazon orders',
  'Delete your account and your data is deleted within 30 days, except records we must keep',
  'Ask for access to or deletion of your data at support@sparkinventory.com',
] as const;

export function SecurityPage() {
  const { signupUrl } = useCtaLinks();

  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        <section className="relative overflow-hidden px-6 pb-16 pt-28 md:px-8 lg:pb-20 lg:pt-36">
          <div className="absolute inset-0 dot-grid opacity-25" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_65%_at_30%_0%,rgba(6,182,212,0.14),transparent_66%)]" />
          <div className="relative mx-auto max-w-[1100px]">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-300">Security and privacy</p>
            <h1 className="mt-6 max-w-4xl text-4xl font-bold leading-[1.06] tracking-tight sm:text-6xl">
              Your data stays yours.
              <span className="block bg-gradient-to-r from-cyan-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">Here is how, in plain English.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
              Spark holds your products, orders, suppliers, and customer details so it can plan your inventory. We don’t sell any of it, we don’t use it for advertising, and we don’t use it to train AI foundation models.
            </p>
          </div>
        </section>

        <section className="px-6 pb-16 md:px-8 lg:pb-20" aria-label="Key commitments">
          <div className="mx-auto grid max-w-[1100px] gap-4 md:grid-cols-3">
            {highlights.map(([title, body]) => (
              <div key={title} className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6">
                <h2 className="text-lg font-semibold text-cyan-200">{title}</h2>
                <p className="mt-2 text-[15px] leading-6 text-[#b8bfcc]">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="px-6 pb-16 md:px-8 lg:pb-20" aria-labelledby="does-never-heading">
          <div className="mx-auto max-w-[1100px]">
            <h2 id="does-never-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">What Spark does and never does</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-emerald-400/25 bg-white/[0.02] p-7">
                <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-emerald-300">Spark does</h3>
                <ul className="mt-5 space-y-4">
                  {sparkDoes.map((item) => (
                    <li key={item} className="flex gap-3 text-[15px] leading-6">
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
                    <li key={item} className="flex gap-3 text-[15px] leading-6">
                      <X className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="px-6 pb-16 md:px-8 lg:pb-20" aria-labelledby="data-table-heading">
          <div className="mx-auto max-w-[1100px]">
            <h2 id="data-table-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">What we hold, why, and for how long</h2>
            <p className="mt-3 text-[#b8bfcc]">Summarized from our <Link to="/privacy-policy/" className="text-cyan-300 underline-offset-4 hover:underline">Privacy Policy</Link>, which is the full and binding version.</p>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-white/[0.08]">
              <table className="w-full min-w-[720px] text-left text-[15px] leading-6">
                <thead className="bg-white/[0.04] text-xs uppercase tracking-[0.1em] text-[#8b95a8]">
                  <tr>
                    <th scope="col" className="w-[28%] px-5 py-4 font-semibold">Data</th>
                    <th scope="col" className="w-[34%] px-5 py-4 font-semibold">Why Spark uses it</th>
                    <th scope="col" className="w-[38%] px-5 py-4 font-semibold">How long we keep it</th>
                  </tr>
                </thead>
                <tbody>
                  {dataRows.map(([data, why, retention]) => (
                    <tr key={data} className="border-t border-white/[0.06]">
                      <th scope="row" className="px-5 py-4 align-top font-semibold">{data}</th>
                      <td className="px-5 py-4 align-top text-[#b8bfcc]">{why}</td>
                      <td className="px-5 py-4 align-top text-[#b8bfcc]">{retention}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="px-6 pb-20 md:px-8 lg:pb-28">
          <div className="mx-auto grid max-w-[1100px] gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-7">
              <h2 className="text-xl font-bold">When data leaves Spark</h2>
              <p className="mt-3 text-[15px] leading-6 text-[#b8bfcc]">Only to providers that help us run the service, and only for that purpose.</p>
              <dl className="mt-5 space-y-4 text-[15px] leading-6">
                {processors.map(([name, purpose]) => (
                  <div key={name}>
                    <dt className="font-semibold">{name}</dt>
                    <dd className="text-[#b8bfcc]">{purpose}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-7">
              <h2 className="text-xl font-bold">You stay in control</h2>
              <ul className="mt-5 space-y-4 text-[15px] leading-6 text-[#b8bfcc]">
                {controls.map((item) => (
                  <li key={item} className="flex gap-3">
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="border-t border-white/[0.06] bg-[#080b12] px-6 py-20 text-center md:px-8 lg:py-24">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Plan your inventory without giving up your data</h2>
          <p className="mx-auto mt-4 max-w-xl text-[#b8bfcc]">Questions about security or privacy? Email <a href="mailto:support@sparkinventory.com" className="text-cyan-300 underline-offset-4 hover:underline">support@sparkinventory.com</a>.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={signupUrl} className="inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-7 text-sm font-semibold transition-transform hover:scale-[1.02]">Start Free</a>
            <Link to="/privacy-policy/" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-7 text-sm font-semibold transition-colors hover:bg-white/[0.08]">
              Read the Privacy Policy <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <AgencyFooter />
    </div>
  );
}
