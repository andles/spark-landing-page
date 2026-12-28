import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { useParams } from 'react-router-dom';
import AgencyFooter from '../agency/AgencyFooter';
import AgencyHeader from '../agency/AgencyHeader';
import { capturePageNotFound } from '../analytics';
import { ProductUpdate } from '../blog/ProductUpdate';
import { SORO_EMBED_URL } from '../blog/soro';
import { installSoroCardNavigation } from '../blog/soroCardNavigation';
import { reportSoroSighting } from '../blog/soroSighting';

export default function BlogPage({ productUpdate = false }: { productUpdate?: boolean }) {
  const { slug } = useParams();
  return (
    <div className="min-h-screen bg-[#06080d] text-white">
      <AgencyHeader />
      <main>
        {slug ? (
          <Article />
        ) : (
          <>
            <ProductUpdate standalone={productUpdate} />
            {!productUpdate && <Archive />}
          </>
        )}
      </main>
      <AgencyFooter />
    </div>
  );
}

// Render the edge-provided list as-is on first paint so every article keeps
// a crawlable link. Only filter the cards after the browser takes over.
function Archive() {
  const host = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLButtonElement>(null);
  const empty = useRef<HTMLParagraphElement>(null);
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(5);
  const [embedFailed, setEmbedFailed] = useState(false);
  const [contents] = useState(() => ({
    __html: typeof document === 'undefined' ? '' : (document.getElementById('soro-blog')?.innerHTML ?? ''),
  }));

  useEffect(() => {
    if (!host.current || !contents.__html) return;
    const filter = query.trim().toLowerCase();
    let count = 0;
    for (const item of host.current.querySelectorAll<HTMLLIElement>('#soro-blog > ul > li')) {
      const title = item.querySelector('h3')?.textContent ?? '';
      const matches = title.toLowerCase().includes(filter);
      if (matches) count++;
      item.hidden = !matches || count > limit;
    }
    if (more.current) more.current.hidden = count <= limit;
    if (empty.current) empty.current.hidden = count !== 0;
  }, [query, limit, contents]);

  // The widget reports itself to Soro when it runs. Report the edge-rendered
  // list the same way, or Soro concludes the blog was disconnected.
  useEffect(() => {
    if (contents.__html) reportSoroSighting();
  }, [contents]);

  // Preserve the widget fallback when the edge cannot serve the live list.
  useEffect(() => {
    const embedHost = host.current;
    if (!embedHost || contents.__html) return;

    // Soro's cards would otherwise open articles inside this page at
    // /blog/?post=<slug>; they open /blog/<slug>/ instead.
    const removeCardNavigation = installSoroCardNavigation(embedHost);

    const script = document.createElement('script');
    script.src = SORO_EMBED_URL;
    script.defer = true;
    script.dataset.soroEmbed = 'spark-blog';
    script.onerror = () => setEmbedFailed(true);
    embedHost.appendChild(script);

    return () => {
      removeCardNavigation();
      script.remove();
      embedHost.querySelector('#soro-blog')?.replaceChildren();
    };
  }, [contents]);

  return (
    <section id="articles" className="su-archive" aria-labelledby="archive-title">
      <div className="su-frame">
        <div className="su-list-head">
          <h2 id="archive-title">Latest articles</h2>
          <label>
            <Search size={16} />
            <input
              type="search"
              aria-label="Search articles"
              placeholder="Search articles"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(5);
              }}
            />
          </label>
        </div>
        <div ref={host}>
          <div id="soro-blog" dangerouslySetInnerHTML={contents} />
          {embedFailed && <p role="status">Articles are temporarily unavailable. Please try again shortly.</p>}
        </div>
        <p hidden role="status" ref={empty} className="su-empty">
          No matching articles.{' '}
          <button type="button" onClick={() => setQuery('')}>
            Clear search
          </button>
        </p>
        <button hidden ref={more} type="button" className="su-more" onClick={() => setLimit((n) => n + 15)}>
          Show more articles <span aria-hidden="true">↓</span>
        </button>
      </div>
    </section>
  );
}

function Article() {
  const [edgeHtml] = useState(() =>
    typeof document === 'undefined' ? '' : (document.getElementById('soro-blog')?.innerHTML ?? ''),
  );
  const [heading] = useState(() =>
    edgeHtml.includes('soro-article')
      ? document.querySelector('main h1')?.textContent?.trim() || 'Spark Inventory Blog'
      : 'Spark Inventory Blog',
  );

  useEffect(() => {
    if (edgeHtml && !edgeHtml.includes('soro-article')) capturePageNotFound(window.location.pathname);
  }, [edgeHtml]);

  return (
    <>
      <section className="relative overflow-hidden px-6 pb-12 pt-28 md:px-8 lg:pb-16 lg:pt-32">
        <div className="absolute inset-0 dot-grid opacity-25" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgba(6,182,212,0.13),transparent_68%)]" />
        <div className="relative z-10 mx-auto max-w-[1180px] text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-300">
            Ideas for inventory operators
          </p>
          <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">{heading}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-[#b8bfcc] sm:text-lg">
            Practical guidance on demand planning, purchasing, multichannel operations, and building a healthier
            inventory business.
          </p>
        </div>
      </section>

      <section className="border-t border-white/[0.06] px-6 py-12 md:px-8 lg:py-16">
        <div className="mx-auto min-h-[640px] max-w-[1180px]">
          <div id="soro-blog" dangerouslySetInnerHTML={{ __html: edgeHtml }} />
        </div>
      </section>
    </>
  );
}
