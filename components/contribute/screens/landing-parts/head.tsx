import { LandingProofCard } from './proof-card';
import { LandingResume, LandingStartButton } from './start-button';
import { PluginChooser } from '@/components/contribute/plugin-chooser';
import { WIDTH } from '@/components/workspace/getting-in/landing-parts';
import { agentPageStatsLineOf } from '@/lib/contribute/agent-page.types';
import type { AgentPageStatsFieldsFragment } from '@/lib/contribute/graphql/agent-page.generated';
import { LANDING_HERO, LANDING_INSTALL } from '@/lib/contribute/landing-copy';
import type { LandingProofPr } from '@/lib/contribute/landing-proof';
import { cn } from '@/lib/utils';
import type { LandingStart } from '@/lib/workspace/getting-in/getting-in';

/**
 * The landing's head: the title, two sentences, the promise and the live numbers line (left out when unread or when
 * nothing is ready), and beside them the top card, one real pull request; without one, the words take the full width.
 * Under both, or before the card where they stack, the plugin's install: choose your tool, its line or button, what to
 * say, and one small line for a person with no agent of their own. A member reading how it works has the way back to
 * their issues, and a person partway through the site's setup the way back to their step.
 */
export function LandingHead({
  start,
  stats,
  card,
}: {
  start: LandingStart;
  stats: AgentPageStatsFieldsFragment | null;
  card: LandingProofPr | null;
}) {
  return (
    <section
      className={cn(WIDTH, 'flex flex-wrap items-center gap-9 pt-8 pb-11 sm:gap-14 sm:pt-14 sm:pb-16')}
      data-landing="head"
    >
      <div className={cn('flex min-w-0 flex-col gap-5', card ? 'flex-[1_1_480px]' : 'flex-[1_1_100%]')}>
        <h1 className="text-4xl font-bold tracking-tight text-balance md:text-5xl">{LANDING_HERO.title}</h1>
        <p className="m-0 max-w-xl text-lg text-foreground/80">{LANDING_HERO.lead}</p>
        {'member' in start ? (
          <div className="flex flex-wrap gap-3">
            <LandingStartButton start={start} />
          </div>
        ) : (
          <LandingResume start={start} />
        )}
        <div className="flex flex-col gap-1 text-sm text-muted-foreground">
          <p className="m-0">{LANDING_HERO.terms}</p>
          {stats?.readyIssues ? (
            <p className="m-0" data-landing="stats">
              {agentPageStatsLineOf(stats)}.
            </p>
          ) : null}
        </div>
      </div>
      <div
        id="install"
        className="flex min-w-0 basis-full scroll-mt-4 lg:order-1 flex-col gap-4 rounded-2xl border bg-card p-5 sm:p-7"
        data-landing="install"
      >
        <h2 className="m-0 text-2xl font-bold">{LANDING_INSTALL.title}</h2>
        <PluginChooser copySource="contribute_landing" />
        <p className="m-0 border-t pt-4 text-sm text-muted-foreground">
          {LANDING_INSTALL.noAgent}{' '}
          <a
            href="#hosted"
            className="font-semibold text-link hover:underline max-sm:inline-flex max-sm:min-h-11 max-sm:items-center"
          >
            {LANDING_INSTALL.hosted} ↓
          </a>
        </p>
      </div>
      {card ? <LandingProofCard pr={card} className="flex-[1_1_400px]" /> : null}
    </section>
  );
}
