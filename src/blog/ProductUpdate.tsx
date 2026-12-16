import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Play, AudioLines, Sparkles, Copy, Check, ArrowLeft } from 'lucide-react';

import { articleUrl } from './soro';
import { updatePath, whatsNew } from './whatsNew';
import { useCtaLinks } from '../agency/ctaLinks';

const source = whatsNew.video;
const poster = whatsNew.poster;
const shareUrl = articleUrl(whatsNew.slug);
const attribution = { source: 'whats-new-in-spark' };

const chapters = [
  [6, 'Set up with Foundations'],
  [12, 'Connect ChatGPT, Claude and Gmail'],
  [26, 'Model the sale with Demand ESP'],
  [40, 'Set rules for seven bots'],
  [48, 'Draft a purchase order by text'],
] as const;

function CopyLink() {
  const [status, setStatus] = useState<'ready' | 'copied' | 'manual'>('ready');
  useEffect(() => {
    if (status !== 'copied') return;
    const timer = window.setTimeout(() => setStatus('ready'), 2500);
    return () => window.clearTimeout(timer);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  }
  return (
    <>
      <button type="button" className="su-action" onClick={copy} aria-live="polite">
        {status === 'copied' ? (
          <>
            <Check size={16} /> Link copied
          </>
        ) : (
          <>
            <Copy size={15} /> Copy link
          </>
        )}
      </button>
      {status === 'manual' && (
        <label className="su-manual">
          Copy this link
          <input
            aria-label="Link to this post"
            readOnly
            value={shareUrl}
            onFocus={(event) => event.target.select()}
            onClick={(event) => event.currentTarget.select()}
          />
        </label>
      )}
    </>
  );
}

export function ProductUpdate({ standalone = false }: { standalone?: boolean }) {
  const { signupUrl } = useCtaLinks(attribution);
  const Heading = standalone ? 'h1' : 'h2';
  const player = useRef<HTMLVideoElement>(null);
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [chapter, setChapter] = useState(-1);
  const [failed, setFailed] = useState(false);
  function start(seconds = 0) {
    const v = player.current;
    if (!v) return;
    setOpened(true);
    setFailed(false);
    v.currentTime = seconds;
    v.play().catch((error: DOMException) => {
      if (error.name !== 'AbortError') setFailed(true);
    });
    const bounds = v.getBoundingClientRect();
    if (bounds.top < 68 || bounds.bottom > window.innerHeight) {
      v.scrollIntoView({
        block: 'center',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    }
  }
  return (
    <section className="spark-update" aria-labelledby={standalone ? 'update-title' : 'spark-blog-title'}>
      <div className="su-frame">
        <div className="su-mast">
          {standalone ? (
            <>
              <a href="/blog/">
                <ArrowLeft size={16} /> Spark Inventory Blog
              </a>
              <CopyLink />
            </>
          ) : (
            <>
              <h1 id="spark-blog-title">Spark Inventory Blog</h1>
              <a href="#articles">
                All articles <ArrowDown size={15} strokeWidth={1.7} />
              </a>
            </>
          )}
        </div>
        <article className="su-story" aria-labelledby="update-title">
          <div className="su-intro">
            <div className="su-eyebrow">
              <Sparkles size={17} strokeWidth={1.7} /> {standalone ? 'What’s new in Spark' : 'Featured update'}
            </div>
            <Heading id="update-title">
              Big sale next week.
              <br />
              <span>Enough stock?</span>
            </Heading>
            <p>
              In 64 seconds, see Spark’s inventory operations software forecast demand for a promotion, spot a
              shortfall and draft a purchase order by text.
            </p>
            <div className="su-actions">
              {standalone ? (
                <a className="su-trial" href={signupUrl}>
                  Start free trial <ArrowUpRight size={16} />
                </a>
              ) : (
                <>
                  <a className="su-action su-open" href={updatePath}>
                    View full post <ArrowUpRight size={16} />
                  </a>
                  <CopyLink />
                </>
              )}
            </div>
          </div>
          <aside className="su-film" aria-label="Product update video">
            <div className="su-screen">
              <video
                ref={player}
                src={source}
                controls={opened}
                aria-label="What’s new in Spark Inventory, a 64-second product demo"
                playsInline
                preload="none"
                poster={poster}
                onPlaying={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onEnded={() => {
                  setOpened(false);
                  setPlaying(false);
                  setChapter(-1);
                  setFailed(false);
                }}
                onError={() => setFailed(true)}
                onTimeUpdate={(event) => {
                  let current = -1;
                  const time = event.currentTarget.currentTime;
                  chapters.forEach(([at], i) => {
                    if (time >= at) current = i;
                  });
                  setChapter(current);
                }}
              />
              {!opened && (
                <button
                  type="button"
                  className="su-cover"
                  aria-label="Play What’s New in Spark, 1 minute 4 seconds"
                  onClick={() => start()}
                >
                  <img src={poster} alt="" width="1920" height="1080" />
                </button>
              )}
            </div>
            {failed && (
              <p role="alert">
                The video couldn’t play here.{' '}
                <a href={source} download="Spark-Inventory-Whats-New-HD.mp4">
                  Download the HD video
                </a>
              </p>
            )}
            <div className="su-chapters">
              <div className="su-label">In this video</div>
              {chapters.map(([at, name], i) => (
                <button
                  key={at}
                  type="button"
                  aria-current={opened && chapter === i ? 'true' : undefined}
                  onClick={() => start(at)}
                >
                  <span className="su-play">
                    {playing && chapter === i ? (
                      <AudioLines size={15} />
                    ) : (
                      <Play fill="currentColor" strokeWidth={0} size={13} />
                    )}
                  </span>
                  <span>{name}</span>
                  <time dateTime={'PT' + at + 'S'}>0:{String(at).padStart(2, '0')}</time>
                </button>
              ))}
            </div>
          </aside>
          <div className="su-copy">
            <h3>Start with what’s on hand</h3>
            <p>
              Connect Shopify or QuickBooks in Foundations, or upload an Excel or CSV file. Sparki checks your
              products, stock by location and sales history. Ask ChatGPT or Claude, “How much Yuzu Fizz do we
              have?”
            </p>
            <p>
              Gmail is one of dozens of <a href="/integrations/">new integrations</a>. When a supplier confirms
              a Thursday ship date, Spark can update the matching purchase order and link it to the email.
            </p>
            <h3>See how much to order and when</h3>
            <p>
              In our Yuzu Fizz example, Demand ESP starts with a forecast of 400 cans. Compare a 20%, 50% or 80%
              sales lift. At 50%, demand rises to 600. With 360 on hand, Spark recommends ordering{' '}
              <strong>240 cans by Tuesday</strong>.
            </p>
            <h3>Decide what Spark can do for you</h3>
            <p>
              Seven bots help with setup, data checks, demand, reorders, sales channels, supplier emails and
              alerts. Your rules tell them when to observe, propose or act on autopilot. Want to review every
              draft? Set the Replenishment bot to <strong>Propose</strong>.
            </p>
            <p>
              Text Sparki, “Draft a PO for 240 cans of Yuzu Fizz.” Check the supplier and quantity, then reply{' '}
              <strong>YES</strong> to create the draft.
            </p>
            <p className="su-note">Texting is available to owners and admins with a U.S. mobile number.</p>
            <a className="su-cta" href={signupUrl}>
              Start free trial <ArrowUpRight size={17} />
            </a>
          </div>
        </article>
      </div>
    </section>
  );
}
