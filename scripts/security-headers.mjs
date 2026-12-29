// Build-time Content-Security-Policy for the marketing site.
//
// Usage: node scripts/security-headers.mjs <distDir>
//
// Run after prerender.mjs. It hashes every inline <script> in every built
// HTML page and writes <distDir>/_headers with the site's
// Content-Security-Policy. Netlify applies _headers together with the
// [[headers]] blocks in netlify.toml, which carry the other security
// headers (nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy).
//
// Rollout: the full allowlist first shipped as Report-Only. On 2026-11-24 a
// production browser session with CookieYes, the Google tag, LinkedIn, the
// OpenAI pixel, Phas3 and the Soro blog embed loaded reported no
// violations, so the full policy is now enforced. To trial a large change
// to the allowlist, set ENFORCE_ALLOWLIST to false for a deploy: the
// baseline stays enforced and the full policy is reported only.
//
// Hashing at build time means an edit to an inline script in index.html
// (Google tag, consent-gated tags, campaign scripts) is allowed by the
// policy automatically instead of being blocked in production.
//
// To add a third-party tag, add its hosts to THIRD_PARTY below, under the
// directive the browser reports in a "Refused to load" console error.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

// Hosts each third-party tag needs, by directive.
export const THIRD_PARTY = {
  cookieYes: {
    'script-src': ['https://cdn-cookieyes.com'],
    'connect-src': ['https://cdn-cookieyes.com', 'https://log.cookieyes.com', 'https://directory.cookieyes.com'],
    'img-src': ['https://cdn-cookieyes.com'],
  },
  // Google tag (Google Analytics and Google Ads, gtag.js), per Google's CSP
  // guide: https://developers.google.com/tag-platform/security/guides/csp
  // A wildcard host does not match the bare domain, so analytics.google.com is
  // listed next to *.analytics.google.com. The guide allows all of
  // *.google.com; only the Analytics host is needed, so the rest stays blocked.
  googleTag: {
    'script-src': ['https://*.googletagmanager.com', 'https://www.googleadservices.com', 'https://googleads.g.doubleclick.net', 'https://www.google.com'],
    'connect-src': ['https://*.googletagmanager.com', 'https://*.google-analytics.com', 'https://analytics.google.com', 'https://*.analytics.google.com', 'https://*.g.doubleclick.net', 'https://ad.doubleclick.net', 'https://www.google.com', 'https://google.com', 'https://www.googleadservices.com', 'https://pagead2.googlesyndication.com'],
    'img-src': ['https://*.googletagmanager.com', 'https://*.google-analytics.com', 'https://analytics.google.com', 'https://*.analytics.google.com', 'https://*.g.doubleclick.net', 'https://ad.doubleclick.net', 'https://www.google.com', 'https://google.com', 'https://www.googleadservices.com', 'https://pagead2.googlesyndication.com'],
    'frame-src': ['https://*.googletagmanager.com', 'https://td.doubleclick.net', 'https://bid.g.doubleclick.net'],
  },
  linkedInInsight: {
    'script-src': ['https://snap.licdn.com'],
    'connect-src': ['https://px.ads.linkedin.com'],
    'img-src': ['https://px.ads.linkedin.com'],
  },
  openAiPixel: {
    'script-src': ['https://bzrcdn.openai.com'],
    'connect-src': ['https://bzrcdn.openai.com', 'https://bzr.openai.com'],
  },
  phas3: {
    'script-src': ['https://www.phas3.ai'],
    'connect-src': ['https://www.phas3.ai', 'https://phas3.ai'],
  },
  calendly: {
    'script-src': ['https://assets.calendly.com'],
    'style-src': ['https://assets.calendly.com'],
    'frame-src': ['https://calendly.com'],
  },
  youTube: {
    'frame-src': ['https://www.youtube-nocookie.com', 'https://www.youtube.com'],
    'img-src': ['https://i.ytimg.com'],
  },
  // Soro blog embed on /blog. Article images come from Soro's Supabase storage.
  soro: {
    'script-src': ['https://app.trysoro.com'],
    'connect-src': ['https://app.trysoro.com'],
    'img-src': ['https://afocirmbqdxnkyescnev.supabase.co'],
  },
  sparkForms: {
    'connect-src': ['https://forms.sparkinventory.com'],
  },
  // The Spark API the site posts to cross-origin: webinar registration
  // (src/webinarSignup.ts) and partner applications (src/partnerApplication.ts).
  // Without it the enforced policy blocks those fetches and registration fails.
  sparkApi: {
    'connect-src': ['https://api.sparkinventory.com'],
  },
};

// Origin of a build-time API override (VITE_SPARK_API_URL), so a build that
// points the forms at another API also allows it.
export function apiOverrideOrigin(apiUrl = process.env.VITE_SPARK_API_URL) {
  const trimmed = apiUrl?.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    return url.protocol === 'https:' ? url.origin : null;
  } catch {
    return null;
  }
}

// Netlify injects its Drawer (a review toolbar in an app.netlify.com iframe)
// into deploy previews and branch deploys only. Without this the enforced
// frame-src blocks it and reviewers see an empty grey bar at the bottom of
// the page. Production builds never get this source.
export const NETLIFY_DRAWER_ORIGIN = 'https://app.netlify.com';

export function previewFrameSources(context = process.env.CONTEXT) {
  return context === 'deploy-preview' || context === 'branch-deploy' ? [NETLIFY_DRAWER_ORIGIN] : [];
}

const BASE = {
  'default-src': ["'self'"],
  'script-src': ["'self'"],
  // React renders style props as inline style attributes, and the consent
  // banner and Calendly widget inject styles.
  'style-src': ["'self'", "'unsafe-inline'"],
  'img-src': ["'self'", 'data:', 'blob:'],
  'font-src': ["'self'", 'data:'],
  'media-src': ["'self'"],
  'connect-src': ["'self'"],
  'frame-src': ["'self'"],
  'worker-src': ["'self'", 'blob:'],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'self'"],
};

const DIRECTIVE_ORDER = Object.keys(BASE);

export const ENFORCE_ALLOWLIST = true;

// Directives that cannot break a third-party tag, enforced from day one.
export const ENFORCED_BASELINE = "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; upgrade-insecure-requests";

export function htmlFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...htmlFiles(path));
    else if (entry.name.endsWith('.html')) files.push(path);
  }
  return files;
}

// Inline scripts the browser executes. JSON-LD and other data blocks are not
// executed, so CSP does not apply to them and they need no hash.
export function inlineScriptHashes(html) {
  const hashes = [];
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = match[1];
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const type = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) ?? [])[1]?.toLowerCase();
    if (type && !['text/javascript', 'application/javascript', 'module'].includes(type)) continue;
    hashes.push(`'sha256-${createHash('sha256').update(match[2], 'utf8').digest('base64')}'`);
  }
  return hashes;
}

export function buildContentSecurityPolicy(htmlDocuments) {
  const directives = Object.fromEntries(DIRECTIVE_ORDER.map((name) => [name, new Set(BASE[name])]));
  for (const tag of Object.values(THIRD_PARTY)) {
    for (const [name, sources] of Object.entries(tag)) {
      if (!directives[name]) throw new Error(`Unknown CSP directive ${name}`);
      for (const source of sources) directives[name].add(source);
    }
  }
  for (const source of previewFrameSources()) directives['frame-src'].add(source);
  const apiOrigin = apiOverrideOrigin();
  if (apiOrigin) directives['connect-src'].add(apiOrigin);
  const hashes = new Set(htmlDocuments.flatMap(inlineScriptHashes));
  for (const hash of [...hashes].sort()) directives['script-src'].add(hash);
  return [...DIRECTIVE_ORDER.map((name) => `${name} ${[...directives[name]].join(' ')}`), 'upgrade-insecure-requests'].join('; ');
}

export function headersFile(policy, enforceAllowlist = ENFORCE_ALLOWLIST) {
  const lines = enforceAllowlist
    ? [`  Content-Security-Policy: ${policy}`]
    : [`  Content-Security-Policy: ${ENFORCED_BASELINE}`, `  Content-Security-Policy-Report-Only: ${policy}`];
  return `/*\n${lines.join('\n')}\n`;
}

function main() {
  const dist = process.argv[2];
  if (!dist) {
    console.error('usage: node scripts/security-headers.mjs <distDir>');
    process.exit(1);
  }
  const pages = htmlFiles(dist);
  const policy = buildContentSecurityPolicy(pages.map((file) => readFileSync(file, 'utf8')));
  writeFileSync(join(dist, '_headers'), headersFile(policy));
  console.log(`wrote ${join(dist, '_headers')} (CSP covering ${pages.length} pages)`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
