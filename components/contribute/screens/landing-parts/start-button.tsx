import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import { ResumeLink } from '@/components/workspace/getting-in/resume-link';
import { PHONE_LINK } from '@/components/workspace/ui/phone-link';
import { LANDING_INSTALL } from '@/lib/contribute/landing-copy';
import { cn } from '@/lib/utils';
import { contributeSource } from '@/lib/workspace/click-tracking';
import type { LandingStart } from '@/lib/workspace/getting-in/getting-in';
import { GETTING_IN_PATHS, WORKSPACE_PATHS } from '@/lib/workspace/paths';

/**
 * The landing's one button. Full width on a phone. Up to the plugin's install on this page; for a member reading how it
 * works, Go to your issues, back to Contribute home. A signed-in person who is partway through the site's setup has the
 * way back to their step beside it.
 */
export function LandingStartButton({ start }: { start: LandingStart }) {
  const classes = cn(buttonVariants({ size: 'lg' }), 'min-h-11.5 px-5 text-base font-semibold max-sm:flex-[1_1_100%]');
  if ('member' in start) {
    return (
      // Unmarked: a member going back to their issues is no start, and the landing's mark counts starts.
      <Link href={WORKSPACE_PATHS.contribute} prefetch={false} className={classes} data-landing-start="">
        Go to your issues
      </Link>
    );
  }
  const partway = start.signedIn && start.href !== GETTING_IN_PATHS.contributeStart;
  return (
    <>
      <a href="#install" className={classes} data-landing-start="">
        {LANDING_INSTALL.title}
      </a>
      {partway ? (
        <ResumeLink
          side="contribute"
          href={start.href}
          signedIn={start.signedIn}
          className={cn('self-center font-semibold text-link hover:underline', PHONE_LINK)}
          data-landing-resume=""
          {...contributeSource('contribute_landing')}
        >
          Continue your setup →
        </ResumeLink>
      ) : null}
    </>
  );
}
