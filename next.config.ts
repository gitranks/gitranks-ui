import { fileURLToPath } from 'node:url';

import type { NextConfig } from 'next';
import { HTML_LIMITED_BOT_UA_RE } from 'next/dist/shared/lib/router/utils/html-bots';

import { FINDINGS_DRAFT_HEADERS, FINDINGS_DRAFT_SOURCE } from './lib/findings/draft-headers';
import { LINK_PAGE_HEADERS, LINK_PAGE_SOURCES } from './lib/link-token/link-token';
import { OLD_SKILLS_REDIRECTS } from './lib/skills/old-addresses';
import { LESSON_VIEW_REDIRECTS, OLD_LEARN_REDIRECTS, OLD_WORKSPACE_REDIRECTS } from './lib/workspace/old-addresses';

const isDev = process.env.NODE_ENV === 'development';

// Bots on this list get metadata blocking in <head> instead of streamed into <body>. Setting the
// option replaces Next's default list, so extend it with AI crawlers and fetchers that read the
// raw HTML without running scripts. The default comes from an internal path: re-check it when
// upgrading Next (a move fails the build, not silently). Requests from these bots skip the
// prerendered page and render on demand; cached data still applies.
const AI_HTML_BOTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'meta-externalagent',
];
const htmlLimitedBots = new RegExp(`${HTML_LIMITED_BOT_UA_RE.source}|${AI_HTML_BOTS.join('|')}`, 'i');

// Every lifetime of cached data that is not one of Next's own (`minutes`, `hours`, `days` and so on), in seconds, named
// by how long an answer stays fresh: a new one gets a name here, not an object at its `cacheLife` call. `next typegen`
// writes the names' types; `lib/cache/lifetimes.spec.ts` holds the numbers.
const CACHE_LIVES = {
  // The stock `hours`, but the same in dev, where `hours` is redefined below.
  hourly: { stale: 300, revalidate: 3_600, expire: 86_400 },
  quarterHour: { stale: 300, revalidate: 900, expire: 86_400 },
  tenMinutes: { stale: 60, revalidate: 600, expire: 86_400 },
  fiveMinutes: { stale: 300, revalidate: 300, expire: 3_600 },
  twoMinutes: { stale: 60, revalidate: 120, expire: 300 },
  // Kept a second minute, stale, while a fresh answer is read.
  oneMinuteThenStale: { stale: 60, revalidate: 60, expire: 120 },
  oneMinute: { stale: 60, revalidate: 60, expire: 60 },
} satisfies NextConfig['cacheLife'];

const nextConfig: NextConfig = {
  output: 'standalone',
  // The build's own `CONTENT_ENGINE_HOLD`, for the pages' script (`lib/env.public.ts`).
  env: { NEXT_PUBLIC_CONTENT_ENGINE_HOLD: process.env.CONTENT_ENGINE_HOLD ?? '' },
  // Next's file-system page cache, but the pages of one developer, organization, repository or post stay in memory:
  // they render per URL, and a crawl would otherwise write each URL to disk. See the handler.
  cacheHandler: fileURLToPath(new URL('./lib/cache/page-cache-handler.cjs', import.meta.url)),
  cacheComponents: true,
  // Next 16.4 warns unless this is set. false keeps the prefetching we had on 16.3; turning it on
  // changes what every <Link> prefetches and needs its own review.
  partialPrefetching: false,
  experimental: {
    // Dev-only instant-navigation checks run only for segments that export `instant`. By default
    // any page or default segment without one turns them on for the whole route, and the empty
    // modal slot is in every route, so the ranking routes' `instant = false` was overridden.
    // The build's own check for uncached data outside Suspense is not affected.
    instantInsights: { validationLevel: 'manual-warning' },
    // The proxy has the server ask itself for some pages again (`askedWithout`). Next ends such a request after 30
    // seconds without a byte, where the page asked for directly would still come.
    proxyTimeout: 120_000,
  },
  cacheLife: {
    ...CACHE_LIVES,
    // redefine the stock 'hours' profile in dev so its TTL = 0
    ...(isDev ? { hours: { stale: 0, revalidate: 1, expire: 1 } } : {}),
  },
  images: {
    // No file of ours goes through the optimizer: it keeps its own copy for a day, whatever the file's cache line says
    // and after the file is gone, which a picture under `/pictures/` must never outlive. An `<Image>` of a local address
    // is `unoptimized`.
    localPatterns: [],
    remotePatterns: [{ protocol: 'https', hostname: 'avatars.githubusercontent.com' }],
    imageSizes: [16, 20, 24, 32, 40],
    minimumCacheTTL: 60 * 60 * 24,
    // Optimized images are kept on disk; without a cap Next allows them half the free disk space.
    // Past this, the least recently used ones are deleted and optimized again when asked for.
    maximumDiskCacheSize: 512 * 1024 * 1024,
  },
  skipTrailingSlashRedirect: true,
  typedRoutes: true,
  htmlLimitedBots,
  // satori/resvg load WASM/native binaries by filesystem path; bundling breaks that under Turbopack.
  serverExternalPackages: ['@resvg/resvg-js', 'satori', 'harfbuzzjs', 'yoga-wasm-web'],
  async headers() {
    return [
      // Next serves the app icons with max-age=0, so a shared cache asks the server again on every request. Pages link
      // them with a content hash in the query, so a changed icon gets a new URL.
      ...['/favicon.ico', '/icon.svg', '/apple-icon.png'].map((source) => ({
        source,
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, s-maxage=604800' }],
      })),
      // Media files are versioned by name (a new cut gets a new file), so they keep for a year.
      {
        source: '/media/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      // The page for maintainers opts repos out with a click, and the consent page connects an agent with one: no
      // other site may frame them.
      ...['/contribute/maintainers', '/contribute/maintainers/', '/contribute/authorize', '/contribute/authorize/'].map(
        (source) => ({
          source,
          headers: [
            { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
            { key: 'X-Frame-Options', value: 'DENY' },
          ],
        }),
      ),
      // The pages a link in our email opens: never indexed, never kept by a shared cache, and no address passed on to
      // another site. Their token is in a cookie, never in the address (`lib/link-token/`).
      ...LINK_PAGE_SOURCES.map((source) => ({
        source,
        headers: Object.entries(LINK_PAGE_HEADERS).map(([key, value]) => ({ key, value })),
      })),
      {
        source: FINDINGS_DRAFT_SOURCE,
        headers: Object.entries(FINDINGS_DRAFT_HEADERS).map(([key, value]) => ({ key, value })),
      },
    ];
  },
  async redirects() {
    return [
      // A ranking without a page number opens its first page. Unknown types fall through to a 404.
      {
        source: '/by/:rankingType(stars|contributions|followers)',
        destination: '/by/:rankingType/1',
        permanent: false,
      },
      // Legacy sitemap locations. The old `app/**/sitemap.ts` routes answered on every
      // dynamic segment, not just the `_` placeholder advertised in robots.txt, so match
      // any segment — crawlers may have discovered `/by/stars/sitemap.xml` and friends.
      { source: '/profile/:login/sitemap.xml', destination: '/sitemaps/profiles/sitemap.xml', permanent: true },
      { source: '/by/:rankingType/sitemap.xml', destination: '/sitemaps/rankings/sitemap.xml', permanent: true },
      { source: '/country/sitemap.xml', destination: '/sitemaps/countries/sitemap.xml', permanent: true },
      { source: '/language/sitemap.xml', destination: '/sitemaps/languages/sitemap.xml', permanent: true },
      { source: '/orgs/sitemap.xml', destination: '/sitemaps/orgs/sitemap.xml', permanent: true },
      // Old workspace addresses (2026-11). Remove after 2027-03-01.
      ...OLD_WORKSPACE_REDIRECTS,
      // A pull request's old Lesson view: the fixer's walkthrough, or an earlier attempt's page.
      ...LESSON_VIEW_REDIRECTS,
      // A person's old public Learn record: their Skills page.
      ...OLD_SKILLS_REDIRECTS,
      // Learn's pages that went away: Issues, Set up Learn, Progress, and Learn's part of the page for maintainers.
      ...OLD_LEARN_REDIRECTS,
    ];
  },
};

export default nextConfig;
