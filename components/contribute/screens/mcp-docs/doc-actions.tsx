import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { START_AGENT_PATH } from '@/lib/workspace/paths';

/** Where to go from the docs: connect (a visitor signs in first), and Contribute, where the reviews wait. */
export function DocActions() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2" data-docs-actions>
      <Link
        href={START_AGENT_PATH}
        prefetch={false}
        className={cn(buttonVariants({ size: 'lg' }), 'min-h-11 px-5 text-base font-semibold max-sm:w-full')}
      >
        Connect your agent
      </Link>
      <Link
        href="/contribute"
        prefetch={false}
        className="inline-flex items-center font-semibold text-link hover:underline max-sm:min-h-11"
      >
        Review your pull requests on Contribute →
      </Link>
    </div>
  );
}
