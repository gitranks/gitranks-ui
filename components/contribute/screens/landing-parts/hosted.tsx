import Link from 'next/link';

import { MUTED_SECTION, WIDTH } from '@/components/workspace/getting-in/landing-parts';
import { PHONE_LINK } from '@/components/workspace/ui/phone-link';
import { LANDING_HOSTED } from '@/lib/contribute/landing-copy';
import { cn } from '@/lib/utils';
import { contributeSource } from '@/lib/workspace/click-tracking';
import type { LandingStart } from '@/lib/workspace/getting-in/getting-in';
import { GETTING_IN_PATHS, WORKSPACE_PATHS } from '@/lib/workspace/paths';

/** The hosted agent, for a person with no coding agent of their own: the second way, smaller than the plugin above it. */
export function LandingHosted({ start }: { start: LandingStart }) {
  const { title, text, action, facts } = LANDING_HOSTED;
  return (
    <section id="hosted" className={cn(MUTED_SECTION, 'scroll-mt-4')} data-landing="hosted">
      <div className={cn(WIDTH, 'flex flex-wrap gap-x-14 gap-y-6 py-9 sm:py-11')}>
        <div className="flex min-w-0 flex-[3_1_380px] flex-col gap-2.5">
          <h2 className="m-0 text-xl font-bold text-balance">{title}</h2>
          <p className="m-0 max-w-prose text-foreground/80">{text}</p>
          <Link
            // A member is past the setup's steps: the key has its own page in their workspace.
            href={'member' in start ? WORKSPACE_PATHS.agentKey : GETTING_IN_PATHS.contributeAgentKey}
            prefetch={false}
            className={cn('self-start font-semibold text-link hover:underline', PHONE_LINK)}
            {...contributeSource('contribute_landing')}
          >
            {action} →
          </Link>
        </div>
        <dl className="m-0 grid min-w-0 flex-[2_1_320px] grid-cols-1 content-start gap-y-0.5 text-sm sm:grid-cols-[100px_1fr] sm:gap-x-4 sm:gap-y-2.5">
          {facts.map(({ label, value }) => (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="m-0 max-sm:mb-2">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
