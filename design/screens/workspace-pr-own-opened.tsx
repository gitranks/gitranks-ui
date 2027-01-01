import type { Route } from 'next';

import type { Screen } from '../registry';
import { PullRequestListView } from '@/components/workspace/pr-parts/pr-list';
import { OwnOpenedPage } from '@/components/workspace/pull-request/own-opened-page';
import { pullRequest } from '@/lib/workspace/__fixtures__/contribute-attempts';
import { PR_NOW, prLists } from '@/lib/workspace/__fixtures__/pull-request';
import { pullRequestPath } from '@/lib/workspace/paths';

/**
 * Pull requests the person's own agent opened: their rows in the list, and the short page of one. Held back from the
 * export (`exported: false`): the export is at its file limit.
 */
export const WORKSPACE_PR_OWN_OPENED_SCREENS: Screen[] = [
  {
    id: 'pull-requests-own-opened',
    title: 'Pull requests the person’s own agent opened',
    area: 'workspace',
    route: '/my/pull-requests',
    exported: false,
    sources: [
      'components/workspace/pr-parts/pr-list.tsx',
      'components/workspace/pull-request/own-opened-page.tsx',
      'lib/workspace/pull-request/own-opened.ts',
    ],
    states: [
      {
        id: 'list',
        title: 'In the list: what each needs and the sentence to say, no button',
        path: '/my/pull-requests',
        height: 700,
        render: () => (
          <main className="mx-auto flex w-full max-w-7xl flex-col gap-7 px-4 pt-7 pb-16">
            <PullRequestListView
              list={prLists.ownOpened}
              now={PR_NOW}
              side="contribute"
              issuesHref={'/contribute' as Route}
              hrefOf={(row) => pullRequestPath({ repo: row.repo, issue: row.issueNumber })}
            />
          </main>
        ),
      },
      {
        id: 'page',
        title: 'Its page: what it needs, the sentence to say, and nothing to press',
        path: '/my/pull-requests/harbor-kit/relay/431',
        height: 600,
        render: () => (
          <main className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 pt-7 pb-16">
            <OwnOpenedPage
              repo="harbor-kit/relay"
              issue={431}
              title="The retry list grows without limit when a webhook keeps failing"
              pullRequest={pullRequest({ number: 447, url: 'https://github.com/harbor-kit/relay/pull/447' })}
              waits={{ needs: 'A check fails', say: 'resolve my pull requests' }}
              now={PR_NOW}
            />
          </main>
        ),
      },
    ],
  },
];
