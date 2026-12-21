import type { ReactNode } from 'react';

import { CARD, Dot, SMALL } from './section';
import { MAINTAINER_SETTINGS_SHOWN } from '@/components/contribute/screens/maintainer-repo-extras';
import { Card } from '@/components/ui/card';
import { CopyButton } from '@/components/workspace/ui/copy-button';
import type { ContributeMaintainerFactsFieldsFragment } from '@/lib/workspace/graphql/maintainer.generated';
import {
  anyPageKey,
  CONFIG_FILE,
  type ConfigExampleLine,
  configAbilitiesOf,
  configExampleOf,
  contributeBadgeMarkdown,
  liveKeysOf,
} from '@/lib/workspace/maintainers/maintainer-config';

/** A `.github/gitranks.yml` as it would be written, each comment above its key. */
export function ConfigFile({ lines }: { lines: ConfigExampleLine[] }) {
  return (
    <pre className="dark overflow-x-auto rounded-lg bg-background px-4 py-3.5 font-mono text-[13px] leading-relaxed text-foreground">
      <code>
        <span className="text-muted-foreground"># {CONFIG_FILE}</span>
        {lines.map(({ key, value, comment }) => (
          <span key={key}>
            {comment ? (
              <>
                {'\n'}
                <span className="text-muted-foreground"># {comment}</span>
              </>
            ) : null}
            {'\n'}
            <span className="text-primary">{key}</span>: <span className="text-warning">{value}</span>
          </span>
        ))}
      </code>
    </pre>
  );
}

/** The badge's Markdown for `repo`, with its Copy button. */
export function BadgeMarkdown({ repo }: { repo: string }) {
  const markdown = contributeBadgeMarkdown(repo);
  return (
    <>
      <pre className="dark rounded-lg bg-background px-4 py-3 font-mono text-[11px] leading-relaxed break-all whitespace-pre-wrap text-foreground">
        {markdown}
      </pre>
      <div>
        <CopyButton text={markdown} label="Copy Markdown" />
      </div>
    </>
  );
}

export function BadgeCard({
  facts,
  badge,
  repo,
  markdown,
}: {
  facts: ContributeMaintainerFactsFieldsFragment | null;
  badge: ReactNode;
  repo: string;
  markdown?: ReactNode;
}) {
  const priority = typeof facts?.badgeBoost === 'number';
  return (
    <Card className={CARD} data-badge-card="">
      <Dot small>1</Dot>
      <strong className="text-base font-semibold">Add the badge</strong>
      <span className={SMALL}>
        Tells contributors you welcome careful AI-assisted help.
        {priority ? ' Repos with the badge come first in their feed.' : null}
      </span>
      {badge ? <div className="dark flex justify-center rounded-lg bg-background p-3.5">{badge}</div> : null}
      {markdown ?? <BadgeMarkdown repo={repo} />}
      {priority ? (
        <span data-badge-priority="" className={SMALL}>
          Priority applies to repos we can suggest: active, with enough stars, and open to outside PRs.
        </span>
      ) : null}
    </Card>
  );
}

export function ConfigCard({ facts }: { facts: ContributeMaintainerFactsFieldsFragment | null }) {
  const live = liveKeysOf(facts);
  const abilities = configAbilitiesOf(live);
  const lines = live.length ? configExampleOf(live) : [{ key: 'contribute', value: 'off' }];
  return (
    <Card className={CARD} data-config-card="">
      <Dot small>2</Dot>
      <strong className="text-base font-semibold">Set your rules in a file</strong>
      <span className={SMALL}>
        {abilities ? `${abilities} Your file wins over everything else.` : 'We read it before every pick and every PR.'}
      </span>
      <ConfigFile lines={lines} />
      {live.length ? (
        <details className="text-[13px]">
          <summary className="flex min-h-11 cursor-pointer list-none items-center text-link hover:underline sm:min-h-0">
            All keys and what they do →
          </summary>
          <dl className="mt-2 flex flex-col gap-2.5" data-config-keys="">
            {live.map(({ key, values, meaning }) => (
              <div key={key} className="flex flex-col gap-0.5">
                <dt className="font-mono font-medium">
                  {key}: <span className="text-muted-foreground">{values}</span>
                </dt>
                <dd className="text-muted-foreground">{meaning}</dd>
              </div>
            ))}
          </dl>
        </details>
      ) : null}
      {MAINTAINER_SETTINGS_SHOWN && anyPageKey(live) ? (
        <span className={SMALL}>
          No access to the repo’s files?{' '}
          <a href="#opt-out" className="text-link hover:underline">
            Set the same rules after signing in →
          </a>
        </span>
      ) : null}
    </Card>
  );
}
