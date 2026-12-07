import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Plus, X } from 'lucide-react';
import BookACallButton from '../../agency/BookACallButton';
import { captureIntegrationEvent } from '../../analytics';
import { isValidEmail, submitIntegrationOnboardingRequest } from '../../integrationOnboardingRequest';
import { allConnectors, type Connector } from './connectors';

type DrawerConnector = Connector & { category: string };

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
const OTHER_SLUG = 'other';
// The one connector with a public step-by-step guide, linked above the onboarding offer.
const ASSISTANT_SLUG = 'claude-chatgpt';
const ASSISTANT_GUIDE_PATH = '/connect-spark-to-your-assistant/';

export function ConnectorMark({ connector, size = 'md' }: { connector: Connector; size?: 'md' | 'lg' }) {
  const box = size === 'lg' ? 'h-12 w-12 rounded-2xl text-sm' : 'h-9 w-9 rounded-xl text-xs';
  if (connector.logo) {
    return (
      <span className={`flex ${box} shrink-0 items-center justify-center border border-white/[0.12] bg-white/[0.06] p-2`}>
        <img src={connector.logo} alt="" className="max-h-full w-auto max-w-full object-contain" />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className={`flex ${box} shrink-0 items-center justify-center border border-white/[0.12] bg-white/[0.06] font-bold text-white`}>
      {connector.mark}
    </span>
  );
}

/** "Xero", "Xero and Shopify", "Xero, Shopify, and ShipStation". */
function listNames(names: string[]): string {
  if (names.length <= 2) return names.join(' and ');
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

function shortName(connector: Connector): string {
  return connector.name.replace(' Seller Central and FBA', '').replace(' for Shopify', '');
}

export function IntegrationDrawer({
  connector,
  signupUrl,
  bookUrl,
  onClose,
}: {
  connector: DrawerConnector;
  signupUrl: string;
  bookUrl: string;
  onClose: () => void;
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [stack, setStack] = useState<string[]>([]);
  const [otherOpen, setOtherOpen] = useState(false);
  const [otherTools, setOtherTools] = useState('');
  const [email, setEmail] = useState('');
  const [onboardingState, setOnboardingState] = useState<'idle' | 'sending' | 'sent' | 'failed' | 'invalid'>('idle');

  const others = useMemo(() => allConnectors.filter((item) => item.slug !== connector.slug), [connector.slug]);
  const selected = useMemo(() => others.filter((item) => stack.includes(item.slug)), [others, stack]);
  const stackSlugs = useMemo(() => [...selected.map((item) => item.slug), ...(otherOpen && otherTools.trim() ? [OTHER_SLUG] : [])], [selected, otherOpen, otherTools]);
  const liveNames = [shortName(connector), ...selected.map(shortName)];

  // Count each opening once.
  useEffect(() => {
    captureIntegrationEvent('integration_viewed', { integration: connector.slug, category: connector.category });
  }, [connector.slug, connector.category]);

  // Report the picked stack once the visitor pauses, not on every chip.
  const stackKey = stackSlugs.join(',');
  const firstStack = useRef(true);
  useEffect(() => {
    if (firstStack.current) { firstStack.current = false; return; }
    if (!stackKey) return;
    const timer = window.setTimeout(() => {
      captureIntegrationEvent('integration_stack_selected', { integration: connector.slug, stack: stackKey.split(',') });
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [stackKey, connector.slug]);

  // Body scroll lock, Escape to close, focus trap, and initial focus.
  useEffect(() => {
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); onClose(); return; }
      if (event.key !== 'Tab' || !panel) return;
      const focusable = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const startUrl = useMemo(() => {
    const url = new URL(signupUrl);
    url.searchParams.set('integration', connector.slug);
    if (stackSlugs.length) url.searchParams.set('stack', stackSlugs.join(','));
    return url.toString();
  }, [signupUrl, connector.slug, stackSlugs]);

  const ctaNames = liveNames.length <= 3 ? listNames(liveNames) : `${liveNames[0]} and ${liveNames.length - 1} more`;

  const toggle = (slug: string) => setStack((current) => current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]);

  const requestOnboarding = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidEmail(email)) { setOnboardingState('invalid'); return; }
    setOnboardingState('sending');
    captureIntegrationEvent('integration_onboarding_requested', { integration: connector.slug, stack: stackSlugs });
    const ok = await submitIntegrationOnboardingRequest({ email, integration: connector.slug, stack: stackSlugs, otherTools: otherOpen ? otherTools : '' });
    setOnboardingState(ok ? 'sent' : 'failed');
  };

  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm motion-safe:animate-[fade-in_0.2s_ease-out]" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="absolute inset-0 flex flex-col overflow-y-auto border-white/[0.08] bg-[#0b0e15] shadow-2xl shadow-black/50 sm:inset-y-0 sm:left-auto sm:right-0 sm:w-[min(480px,100vw)] sm:border-l motion-safe:animate-[slide-in-right_0.25s_ease-out]"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-white/[0.06] bg-[#0b0e15]/95 px-6 py-5 backdrop-blur">
          <div className="flex items-center gap-4">
            <ConnectorMark connector={connector} size="lg" />
            <div>
              <h2 id={titleId} className="text-xl font-semibold text-white">{connector.name}</h2>
              <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/[0.08] px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                Live connector
              </span>
            </div>
          </div>
          <button type="button" onClick={onClose} data-autofocus className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.10] text-[#b8bfcc] transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-8 px-6 py-6">
          <section>
            <h3 className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">What syncs</h3>
            <ul className="mt-3 space-y-2.5">
              {connector.syncs.map((line) => (
                <li key={line} className="flex gap-3 text-sm leading-6 text-[#c9d0dc]">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                  {line}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-base font-semibold text-white">What else do you use with {shortName(connector)}?</h3>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={`Other tools you use with ${connector.name}`}>
              {others.map((item) => {
                const on = stack.includes(item.slug);
                return (
                  <button
                    key={item.slug}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(item.slug)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${on ? 'border-cyan-400/50 bg-cyan-400/[0.12] text-white' : 'border-white/[0.10] bg-white/[0.03] text-[#b8bfcc] hover:border-white/20 hover:text-white'}`}
                  >
                    {on && <Check className="h-3 w-3" aria-hidden="true" />}
                    {shortName(item)}
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={otherOpen}
                onClick={() => setOtherOpen((open) => !open)}
                className={`inline-flex items-center gap-1 rounded-full border border-dashed px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${otherOpen ? 'border-violet-400/60 bg-violet-400/[0.10] text-white' : 'border-white/[0.16] text-[#b8bfcc] hover:text-white'}`}
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                Something else
              </button>
            </div>
            {otherOpen && (
              <label className="mt-3 block">
                <span className="sr-only">Other tools you use</span>
                <input
                  type="text"
                  value={otherTools}
                  onChange={(event) => setOtherTools(event.target.value)}
                  maxLength={200}
                  placeholder="For example NetSuite or ShipBob"
                  className="h-10 w-full rounded-xl border border-white/[0.10] bg-white/[0.04] px-3 text-sm text-white placeholder:text-[#6b7588] focus:border-cyan-400/60 focus:outline-none"
                />
              </label>
            )}
            <p className="mt-4 text-sm text-[#9da8b9]" aria-live="polite">
              {liveNames.length === 1
                ? <><span className="font-semibold text-white">{liveNames[0]}</span> is a live connector today.</>
                : <>{liveNames.length === 2 ? 'Both' : `All ${liveNames.length}`} connect today: <span className="font-semibold text-white">{liveNames.join(', ')}</span></>}
              {otherOpen && otherTools.trim() && <> Not listed yet: {otherTools.trim()}. Ask us about it on an onboarding call.</>}
            </p>
          </section>

          <a
            href={startUrl}
            onClick={() => captureIntegrationEvent('integration_drawer_signup_clicked', { integration: connector.slug, stack: stackSlugs })}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-6 py-3 text-center text-sm font-semibold text-white transition-transform hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0e15]"
          >
            Start free with {ctaNames}
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>

          <section className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5">
            <h3 className="text-sm font-semibold text-white">Want help getting set up?</h3>
            <p className="mt-1 text-sm leading-6 text-[#9da8b9]">We&apos;ll help you connect {shortName(connector)} and get your inventory into Spark.</p>
            {connector.slug === ASSISTANT_SLUG && (
              <Link to={ASSISTANT_GUIDE_PATH} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white">
                Read the setup guide
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
            {onboardingState === 'sent' ? (
              <p className="mt-3 text-sm leading-6 text-emerald-300" role="status">Thanks. We&apos;ll reach out to help you get {shortName(connector)} connected.</p>
            ) : (
              <form onSubmit={requestOnboarding} noValidate className="mt-3 flex flex-col gap-2 sm:flex-row">
                <label className="flex-1">
                  <span className="sr-only">Work email</span>
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => { setEmail(event.target.value); if (onboardingState === 'invalid' || onboardingState === 'failed') setOnboardingState('idle'); }}
                    placeholder="you@company.com"
                    aria-invalid={onboardingState === 'invalid'}
                    className="h-11 w-full rounded-full border border-white/[0.10] bg-white/[0.04] px-4 text-sm text-white placeholder:text-[#6b7588] focus:border-cyan-400/60 focus:outline-none"
                  />
                </label>
                <button type="submit" disabled={onboardingState === 'sending'} className="h-11 rounded-full border border-white/15 bg-white/[0.06] px-5 text-sm font-semibold text-white transition-colors hover:bg-white/[0.10] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">
                  {onboardingState === 'sending' ? 'Sending' : 'Get onboarding help'}
                </button>
              </form>
            )}
            {onboardingState === 'invalid' && <p className="mt-2 text-xs text-rose-300" role="alert">Please enter a valid work email.</p>}
            {onboardingState === 'failed' && <p className="mt-2 text-xs text-rose-300" role="alert">That did not go through. Please try again, or email info@sparkinventory.com.</p>}
            <BookACallButton
              url={bookUrl}
              onClick={() => captureIntegrationEvent('integration_onboarding_call_clicked', { integration: connector.slug, stack: stackSlugs })}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 transition-colors hover:text-white"
            >
              Or book an onboarding call
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </BookACallButton>
          </section>
        </div>
      </div>
    </div>
  );
}
