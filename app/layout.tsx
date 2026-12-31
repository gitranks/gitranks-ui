import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { type ReactNode, Suspense } from 'react';

import { CtaClickTracker } from './components/cta-click-tracker';
import { FlagEmojiPolyfill } from './components/flag-emoji-polyfill';
import { DailyUpdatesVisit } from '@/components/daily-updates/visit/daily-updates-visit';
import { BrowserCheck } from '@/components/infra/browser-check';
import { ContributeClickTracker } from '@/components/infra/contribute-click-tracker';
import { JsonLd } from '@/components/infra/json-ld';
import { NavigationProgress } from '@/components/infra/navigation-progress';
import { NotOnDrafts } from '@/components/infra/not-on-drafts';
import { OldAnalyticsCookies } from '@/components/infra/old-analytics-cookies';
import { SessionProvider } from '@/components/infra/session-provider';
import { ThemeProvider } from '@/components/infra/theme-provider';
import { VisitTracker } from '@/components/infra/visit-tracker';
import { WebAnalytics } from '@/components/infra/web-analytics';
import { Footer } from '@/components/layout/footer';
import { Toaster } from '@/components/ui/sonner';
import { WorkspaceBarGuess } from '@/components/workspace/shell/workspace-bar-guess';
import { SESSION_HINT_SCRIPT } from '@/lib/auth/session-hint';
import { publicSiteUri, visitReportsOn } from '@/lib/env.public';
import { buildSiteJsonLd } from '@/lib/seo/json-ld';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_X_HANDLE } from '@/lib/seo/site';
import { FEDIVERSE_CREATOR } from '@/lib/seo/social-accounts';
import { BAR_GUESS_SCRIPT } from '@/lib/workspace/shell/workspace-bar-guess';

import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
// Ranks, counts and code (also code/kbd/pre through Tailwind's preflight). Not preloaded: today only the badge
// builder's snippet uses it, and it may swap in after first paint there.
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono', preload: false });

const siteUri = publicSiteUri();
const metadataBase = siteUri ? new URL(siteUri) : undefined;

// No `alternates` here: children without their own would inherit the home page canonical.
export const metadata: Metadata = {
  metadataBase,
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_US',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: 'summary',
    site: SITE_X_HANDLE,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  other: { 'fediverse:creator': FEDIVERSE_CREATOR },
};

type RootLayoutProps = {
  children: ReactNode;
  modal: ReactNode;
};

export default function RootLayout({ children, modal }: RootLayoutProps) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <BrowserCheck />
        {/* Before the first paint: marks the root when the browser holds a session, so the header and the bars draw a
            signed-in person's look from the start (`lib/auth/session-hint.ts`). */}
        <script dangerouslySetInnerHTML={{ __html: SESSION_HINT_SCRIPT }} />
        {/* Beside it: marks the root when the page will most likely draw the workspace's tabs, so their place is kept
            from the first paint (`lib/workspace/shell/workspace-bar-guess.ts`). It reads the browser's cookies alone. */}
        <script dangerouslySetInnerHTML={{ __html: BAR_GUESS_SCRIPT }} />
        {/* In the head, not the body: tools that copy the page's text (directory listings, readers) then leave it out. */}
        <JsonLd payloads={buildSiteJsonLd()} />
        <link rel="preconnect" href="https://avatars.githubusercontent.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">
        <SessionProvider>
          <NuqsAdapter>
            <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
              <NavigationProgress />
              <OldAnalyticsCookies />
              <FlagEmojiPolyfill />
              {/* They read the pathname, which can suspend on routes rendered on request. */}
              <Suspense fallback={null}>
                <NotOnDrafts>
                  {/* Before the Contribute tracker: both read the address, and this one takes our own marks out of it. */}
                  {visitReportsOn('visits') ? <VisitTracker /> : <CtaClickTracker />}
                  <ContributeClickTracker />
                  <DailyUpdatesVisit />
                </NotOnDrafts>
              </Suspense>
              {/* The guess of the workspace's bar, made again on each move: it reads the path and the query. */}
              <Suspense fallback={null}>
                <WorkspaceBarGuess />
              </Suspense>
              <div className="flex flex-col min-h-screen">
                {/* No Suspense around the page: React streams a large finished boundary into a hidden
                    segment after the footer, and a fallback here would also turn every notFound()
                    into a 200. Routes that need a fallback add their own boundary. */}
                <div className="grow">{children}</div>
                <Footer />
              </div>
              <Suspense fallback={null}>{modal}</Suspense>
              <Toaster richColors position="top-right" />
            </ThemeProvider>
          </NuqsAdapter>
        </SessionProvider>
        <Suspense fallback={null}>
          <NotOnDrafts>
            <WebAnalytics />
          </NotOnDrafts>
        </Suspense>
      </body>
    </html>
  );
}
