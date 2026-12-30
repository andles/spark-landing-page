// Request-time SEO for the live Soro blog.
//
// Soro's widget renders the blog in the browser and addresses each article as
// /blog/?post=<slug>. Google treats that query parameter as a weak signal: for
// weeks every ?post= URL returned the /blog/ page with a /blog/ canonical, so
// it learned the parameter does not change the content and now leaves new
// ?post= articles as "Discovered, currently not indexed" until someone asks by
// hand. The widget also sets the canonical to the full browser URL, so any
// tracking parameter creates yet another variant.
//
// The Netlify edge function in netlify/edge-functions/soro-blog.ts therefore
// gives every article its own path, /blog/<slug>/, rendered on each request
// from Soro's live article list (no rebuild when Soro publishes). ?post= links
// permanently redirect there, /blog/ links to the paths, and the sitemap lists
// them. Soro's widget runs on /blog/ only when the edge could not fill the list;
// otherwise the page reports itself to Soro (see soroSighting.ts).
//
// Everything here is plain TypeScript with no imports so it runs in both the
// Deno edge runtime and Vitest.

const SORO_API_BASE = 'https://app.trysoro.com';
const SORO_TOKEN = '8a7f0d25-8c1f-451d-81aa-277ecf3a5ae9';
export const SITE_URL = 'https://sparkinventory.com';

export const SORO_EMBED_URL = `${SORO_API_BASE}/api/embed/${SORO_TOKEN}?theme=dark`;
export const SORO_SIGHTINGS_URL = `${SORO_API_BASE}/api/embed/${SORO_TOKEN}/sightings`;

export interface SoroArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  /** Article body HTML, when the embed script ships it inline. */
  content: string;
  /** Publication date as YYYY-MM-DD, when Soro provides one. */
  publishedDate?: string;
  image?: string;
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const isArticleSlug = (value: string) => SLUG_PATTERN.test(value);

// Soro articles whose search intent a page of the site now serves. Each slug
// redirects permanently to that page, and leaves /blog/ and the sitemap, so
// the article and the page never compete for the same searches.
// cloud-based-inventory-management: Google ranks guides and tool comparisons for
// "cloud based inventory management system"; the page adds the sourced price
// comparison the article lacked and replaces its outdated pricing (Dec 30, 2026).
export const MOVED_ARTICLES: Readonly<Record<string, string>> = {
  'cloud-based-inventory-management': '/cloud-inventory-management-software/',
};

/** The site page an article moved to, if it moved. */
export const movedArticlePath = (slug: string): string | undefined =>
  Object.hasOwn(MOVED_ARTICLES, slug) ? MOVED_ARTICLES[slug] : undefined;

/** One page of Soro's article list, as the embed script and the /articles endpoint return it. */
export interface SoroArticlePage {
  page: number;
  totalPages: number;
  articles: unknown[];
}

/**
 * The JSON literal that starts at `start` (an opening [ or {), ending at its
 * matching bracket. Brackets inside strings are skipped.
 */
function jsonLiteralAt(script: string, start: number, name: string): unknown {
  let depth = 0;
  let inString = false;
  for (let i = start; i < script.length; i++) {
    const char = script[i];
    if (inString) {
      if (char === '\\') i++;
      else if (char === '"') inString = false;
    } else if (char === '"') {
      inString = true;
    } else if (char === '[' || char === '{') {
      depth++;
    } else if (char === ']' || char === '}') {
      depth--;
      if (depth === 0) return JSON.parse(script.slice(start, i + 1));
    }
  }
  throw new Error(`Soro embed script has an unterminated ${name} literal`);
}

const pageNumber = (value: unknown, fallback: number) =>
  typeof value === 'number' && Number.isInteger(value) && value >= 1 ? value : fallback;

/** Reads a page object ({ page, totalPages, articles }) from Soro's JSON. */
export function toSoroArticlePage(raw: unknown): SoroArticlePage {
  const record = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  if (!Array.isArray(record.articles)) throw new Error('Soro article page has no articles array');
  const page = pageNumber(record.page, 1);
  return { page, totalPages: Math.max(page, pageNumber(record.totalPages, page)), articles: record.articles };
}

/**
 * The first page of articles from the embed script. Soro declares it as
 * SORO_FIRST_PAGE = { page, totalPages, articles } and serves later pages from
 * its /articles endpoint. Older scripts declared every article at once as
 * SORO_ARTICLES = [...]; that shape is still read, as a single page.
 */
export function extractSoroFirstPage(script: string): SoroArticlePage {
  const firstPage = /\bSORO_FIRST_PAGE\s*=\s*\{/.exec(script);
  if (firstPage) {
    const start = firstPage.index + firstPage[0].length - 1;
    return toSoroArticlePage(jsonLiteralAt(script, start, 'SORO_FIRST_PAGE'));
  }
  const allArticles = /\bSORO_ARTICLES\s*=\s*\[/.exec(script);
  if (allArticles) {
    const start = allArticles.index + allArticles[0].length - 1;
    return { page: 1, totalPages: 1, articles: jsonLiteralAt(script, start, 'SORO_ARTICLES') as unknown[] };
  }
  throw new Error('Soro embed script declares neither SORO_FIRST_PAGE nor SORO_ARTICLES');
}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

export function normalizeSoroArticle(raw: unknown): SoroArticle | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;
  const id = text(record.id);
  const slug = text(record.slug);
  const title = text(record.title);
  if (!id || !title || !SLUG_PATTERN.test(slug)) return null;

  const isoDate = /^\d{4}-\d{2}-\d{2}/.exec(text(record.isoDate))?.[0];
  const image = text(record.image);
  return {
    id,
    slug,
    title,
    excerpt: text(record.excerpt),
    content: text(record.content),
    ...(isoDate ? { publishedDate: isoDate } : {}),
    ...(/^https:\/\//.test(image) ? { image } : {}),
  };
}

/**
 * Makes Soro's article HTML safe to inline in the page: no scripts or inline
 * handlers, and headings demoted so the page keeps its single h1.
 */
export function cleanArticleHtml(html: string): string {
  return html
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, '')
    .replace(/<script\b[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"')
    .replace(/<(\/?)h1(\s|>)/gi, '<$1h2$2');
}

type FetchLike = (url: string) => Promise<{ ok: boolean; status: number; text(): Promise<string>; json(): Promise<unknown> }>;

// A runaway totalPages must not fan out into hundreds of requests per cold start.
const MAX_SORO_PAGES = 20;

/**
 * Every published article, newest first: the first page from Soro's live embed
 * script, the rest from its /articles endpoint. Any page failing rejects the
 * whole list, so an article on a missing page is never answered as a 404.
 */
export async function loadSoroArticles(fetchImpl: FetchLike = fetch): Promise<SoroArticle[]> {
  const response = await fetchImpl(SORO_EMBED_URL);
  if (!response.ok) throw new Error(`Soro embed request failed with HTTP ${response.status}`);
  const first = extractSoroFirstPage(await response.text());

  const laterPages = Array.from({ length: Math.min(first.totalPages, MAX_SORO_PAGES) - 1 }, (_, i) => i + 2);
  const rest = await Promise.all(
    laterPages.map(async (page) => {
      const pageResponse = await fetchImpl(`${SORO_API_BASE}/api/embed/${SORO_TOKEN}/articles?page=${page}`);
      if (!pageResponse.ok) throw new Error(`Soro article page ${page} request failed with HTTP ${pageResponse.status}`);
      return toSoroArticlePage(await pageResponse.json()).articles;
    }),
  );

  const seen = new Set<string>();
  const articles: SoroArticle[] = [];
  for (const raw of [first.articles, ...rest].flat()) {
    const article = normalizeSoroArticle(raw);
    if (!article || seen.has(article.slug)) continue;
    seen.add(article.slug);
    articles.push(article);
  }
  return articles.sort((a, b) => (b.publishedDate ?? '').localeCompare(a.publishedDate ?? ''));
}

/** The article body, cleaned, from the same endpoint as Soro's widget when it is not inline. */
export async function loadSoroArticleContent(article: SoroArticle, fetchImpl: FetchLike = fetch): Promise<string> {
  let content = article.content;
  if (!content) {
    const response = await fetchImpl(`${SORO_API_BASE}/api/embed/${SORO_TOKEN}/articles/${encodeURIComponent(article.slug)}`);
    if (!response.ok) throw new Error(`Soro article ${article.slug} request failed with HTTP ${response.status}`);
    content = text(((await response.json()) as { content?: unknown }).content);
  }
  return cleanArticleHtml(content);
}

export const articlePath = (slug: string) => `/blog/${slug}/`;
export const articleUrl = (slug: string) => `${SITE_URL}${articlePath(slug)}`;

const esc = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const jsonLd = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');

// The prerendered /blog/ page carries exactly one of each of these tags.
function setHeadTag(html: string, pattern: RegExp, replacement: string) {
  return pattern.test(html) ? html.replace(pattern, replacement) : html;
}

const SORO_MOUNT = /<div id="soro-blog"><\/div>/;

// The page's single h1, "Spark Inventory Blog" in the prerendered /blog/ page.
const PAGE_HEADING = /(<h1\b[^>]*>)[\s\S]*?(<\/h1>)/;

// Search results cut titles at about 60 characters. The article title always
// comes first; the brand suffix shrinks, then drops, so it never pushes the
// title past that limit.
const TITLE_LIMIT = 60;
const TITLE_SUFFIXES = [' | Spark Inventory Blog', ' | Spark Inventory', ' | Spark'];

export function articlePageTitle(articleTitle: string): string {
  const fit = TITLE_SUFFIXES.find((suffix) => articleTitle.length + suffix.length <= TITLE_LIMIT);
  return fit === undefined ? articleTitle : `${articleTitle}${fit}`;
}

/**
 * Turns the prerendered /blog/ page into the article's own page: title,
 * description, a self-referencing canonical, social tags, BlogPosting and
 * BreadcrumbList structured data, the article title as the page's h1, and the article text
 * inside the widget's mount point.
 */
export function renderArticlePage(html: string, article: SoroArticle, content: string): string {
  const url = articleUrl(article.slug);
  const title = articlePageTitle(article.title);
  const description = article.excerpt || `${article.title}, from the Spark Inventory blog.`;
  const schema = {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: article.title,
    description,
    url,
    mainEntityOfPage: url,
    // Soro exposes only the publication date, so it is also the last modified
    // date until Soro reports edits.
    ...(article.publishedDate ? { datePublished: article.publishedDate, dateModified: article.publishedDate } : {}),
    ...(article.image ? { image: article.image } : {}),
    author: { '@type': 'Organization', name: 'Spark Inventory', url: `${SITE_URL}/` },
    publisher: { '@id': `${SITE_URL}/#organization` },
    isPartOf: { '@type': 'Blog', '@id': `${SITE_URL}/blog/#blog`, url: `${SITE_URL}/blog/` },
    breadcrumb: { '@id': `${url}#breadcrumb` },
  };
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Spark Inventory', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog/` },
      { '@type': 'ListItem', position: 3, name: article.title, item: url },
    ],
  };
  const graph = { '@context': 'https://schema.org', '@graph': [schema, breadcrumb] };

  let page = html;
  page = setHeadTag(page, /<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  page = setHeadTag(page, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(description)}">`);
  page = setHeadTag(page, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${esc(url)}">`);
  page = setHeadTag(page, /<meta property="og:type" content="[^"]*"\s*\/?>/, '<meta property="og:type" content="article">');
  page = setHeadTag(page, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(title)}">`);
  page = setHeadTag(page, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(description)}">`);
  page = setHeadTag(page, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${esc(url)}">`);
  page = setHeadTag(page, /<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${esc(title)}">`);
  page = setHeadTag(page, /<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${esc(description)}">`);
  if (article.image) {
    page = setHeadTag(page, /<meta property="og:image" content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${esc(article.image)}">`);
    page = setHeadTag(page, /<meta name="twitter:image" content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${esc(article.image)}">`);
    page = page.replace(/\s*<meta property="og:image:(?:type|width|height)" content="[^"]*"\s*\/?>/g, '');
  }
  page = setHeadTag(
    page,
    /<script id="route-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script id="route-jsonld" type="application/ld+json">${jsonLd(graph)}</script>`,
  );

  page = page.replace(PAGE_HEADING, (_match, open: string, close: string) => `${open}${esc(article.title)}${close}`);

  const date = article.publishedDate ? `<time datetime="${article.publishedDate}">${formatArticleDate(article.publishedDate)}</time>` : '';
  return page.replace(
    SORO_MOUNT,
    `<div id="soro-blog"><article class="soro-article">${date}${articleIntroCta(article.slug)}<div>${content}</div>${articleRelatedGuides(article.slug)}${articleEndCta(article.slug)}<p><a href="/blog/">All Spark Inventory Blog articles</a></p></article></div>`,
  );
}

// Internal links for the guides closest to page one in US Google search.
// Search Console (US, Oct 20 to Nov 16 2026) put each of these between average
// position 10 and 20, and the only page linking to any of them was /blog/.
// Each guide is linked from the feature pages listed in `featurePages`
// (FeaturePage's "Guides" section, via guidesForFeature) and from the other
// guides here. The anchor text is the US search the page should rank for.
export interface ArticleGuide {
  slug: string;
  /** Link text: the search the guide answers. */
  anchor: string;
  summary: string;
  /** The product page that does what the guide describes; the end offer's secondary link. */
  feature: { href: string; label: string };
  /** Feature pages that link to this guide, as /path/ with a trailing slash. */
  featurePages: readonly string[];
  related: readonly string[];
}

export const ARTICLE_GUIDES: readonly ArticleGuide[] = [
  {
    slug: 'ecommerce-demand-forecasting-software',
    anchor: 'Ecommerce demand forecasting',
    summary: 'The inputs behind an ecommerce forecast, a worked example, and how it becomes a reorder decision.',
    feature: { href: '/demand-forecasting-software/', label: 'How Spark forecasts demand' },
    featurePages: ['/demand-forecasting-software/', '/features/purchasing/', '/features/inventory/'],
    related: ['set-supplier-lead-times', 'returns-inventory-management-ecommerce'],
  },
  {
    slug: 'set-supplier-lead-times',
    anchor: 'How to set supplier lead times',
    summary: 'Set lead times by supplier or by product from purchase order history, and keep them apart from safety stock.',
    feature: { href: '/features/purchasing/', label: 'Purchasing and reorder planning in Spark' },
    featurePages: ['/features/purchasing/', '/demand-forecasting-software/'],
    related: ['ecommerce-demand-forecasting-software', 'what-is-inventory-aging'],
  },
  {
    slug: 'returns-inventory-management-ecommerce',
    anchor: 'Returns inventory management for ecommerce',
    summary: 'How returned inventory changes the next buying decision, and how to keep returns out of the forecast.',
    feature: { href: '/features/warehousing/', label: 'Warehouse management in Spark' },
    featurePages: ['/features/warehousing/', '/demand-forecasting-software/'],
    related: ['ecommerce-demand-forecasting-software', 'what-is-inventory-aging'],
  },
  {
    slug: 'what-is-inventory-aging',
    anchor: 'What is inventory aging?',
    summary: 'How to measure the age of stock and turn an aging report into the next reorder decision.',
    feature: { href: '/features/inventory/', label: 'Inventory management in Spark' },
    featurePages: ['/features/inventory/', '/features/warehousing/'],
    related: ['returns-inventory-management-ecommerce', 'set-supplier-lead-times'],
  },
];

const guideBySlug = (slug: string) => ARTICLE_GUIDES.find((guide) => guide.slug === slug);

/** The guides a feature page links to, in ARTICLE_GUIDES order. */
export function guidesForFeature(featurePath: string): ArticleGuide[] {
  return ARTICLE_GUIDES.filter((guide) => guide.featurePages.includes(featurePath));
}

function articleRelatedGuides(slug: string): string {
  const guide = guideBySlug(slug);
  if (!guide) return '';
  const related = guide.related.map(guideBySlug).filter((item): item is ArticleGuide => Boolean(item));
  // The guide's feature page is the end offer's secondary link, so it is not repeated here.
  const items = related.map((item) => `<li><a href="${articlePath(item.slug)}">${esc(item.anchor)}</a>: ${esc(item.summary)}</li>`).join('');
  return (
    '<nav class="soro-related" aria-labelledby="soro-related-heading">' +
    '<h2 id="soro-related-heading">Related guides</h2>' +
    `<ul>${items}</ul>` +
    '</nav>'
  );
}

// Most blog readers arrive from a Google search and leave after this one page
// (PostHog, Nov 2026), and until now an article offered no way to try Spark.
// Each article carries a one-line offer under the date and a fuller one after
// the text. Both open the app's sign-up, which AnalyticsTracker records as
// signup_clicked, tagged with the article so sign-ups can be traced to it.
// Copy follows AGENTS.md "Marketing evidence": workflows only, no outcome claims.
const SIGNUP_URL = 'https://app.sparkinventory.com/sign-up';

export const articleSignupUrl = (slug: string) => {
  const source = `blog-${slug}`;
  return `${SIGNUP_URL}?${new URLSearchParams({ source, utm_content: source }).toString()}`;
};

function articleIntroCta(slug: string): string {
  return (
    '<aside class="soro-cta-intro" aria-label="Try Spark Inventory">' +
    'Spark Inventory forecasts demand for every SKU and tells you what to reorder. Free under $150K annual revenue. ' +
    `<a href="${esc(articleSignupUrl(slug))}">Start free</a>` +
    '</aside>'
  );
}

function articleEndCta(slug: string): string {
  const secondary = guideBySlug(slug)?.feature ?? { href: '/demand-forecasting-software/', label: 'How Spark forecasts demand' };
  return (
    '<aside class="soro-cta-end" aria-labelledby="soro-cta-end-heading">' +
    '<p class="soro-cta-eyebrow">Put this into practice</p>' +
    '<h2 id="soro-cta-end-heading">Run these numbers on your own sales history</h2>' +
    '<p>Connect your store or accounting system, or import a spreadsheet. Spark forecasts each item from its own history, ' +
    'flags what will run short, and recommends what to reorder and when. Free under $150K annual revenue includes every feature and unlimited users, with no trial time limit.</p>' +
    '<p class="soro-cta-actions">' +
    `<a class="soro-cta-button" href="${esc(articleSignupUrl(slug))}">Start free</a>` +
    `<a class="soro-cta-secondary" href="${secondary.href}">${esc(secondary.label)}</a>` +
    '</p>' +
    '</aside>'
  );
}

/** Adds a plain link to every article inside the widget's mount point on /blog/. */
export function renderBlogIndex(html: string, articles: SoroArticle[]): string {
  if (!articles.length) return html;
  const items = articles
    .map(({ slug, title, excerpt, image, publishedDate }) => {
      const thumbnail = image ? `<img src="${esc(image)}" alt="" width="144" height="103" loading="lazy">` : '';
      const date = publishedDate ? `<time datetime="${publishedDate}">${formatArticleDate(publishedDate)}</time>` : '';
      const text = `<div><h3>${esc(title)}</h3>${excerpt ? `<p>${esc(excerpt)}</p>` : ''}${date}</div>`;
      return `<li><a href="${articlePath(slug)}">${thumbnail}${text}<span aria-hidden="true">↗</span></a></li>`;
    })
    .join('');
  return html.replace(SORO_MOUNT, () => `<div id="soro-blog"><ul>${items}</ul></div>`);
}

/** Appends every article URL to the prerendered sitemap. */
export function appendArticlesToSitemap(xml: string, articles: SoroArticle[]): string {
  const entries = articles
    .map((article) => {
      const lastModified = article.publishedDate ? `<lastmod>${article.publishedDate}</lastmod>` : '';
      return `  <url><loc>${esc(articleUrl(article.slug))}</loc>${lastModified}</url>`;
    })
    .join('\n');
  return entries ? xml.replace('</urlset>', `${entries}\n</urlset>`) : xml;
}

/** Formats a YYYY-MM-DD date identically everywhere. */
export function formatArticleDate(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${months[month - 1]} ${day}, ${year}`;
}

/** The /blog/ page with its article links, marked noindex, for a slug Soro does not publish. */
export function renderMissingArticle(html: string, articles: SoroArticle[]): string {
  return setHeadTag(renderBlogIndex(html, articles), /<meta name="robots" content="[^"]*"\s*\/?>/, '<meta name="robots" content="noindex, follow">');
}
