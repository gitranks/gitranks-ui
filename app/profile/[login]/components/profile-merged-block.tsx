import type { Route } from 'next';
import Link from 'next/link';

import { ProfileSection } from '@/components/shared/profile-card';
import type { RankMoveRow } from '@/lib/contribute/rank-moves';

/**
 * "Merged with GitRanks Contribute" on a profile, for everyone: the person's last merges that moved their place in the
 * contribution ranking, newest first, each opening its pull request's page. Nothing without a row.
 */
export function ProfileMergedBlock({ rows }: { rows: readonly RankMoveRow[] }) {
  if (!rows.length) return null;
  return (
    <ProfileSection id="profile-merged" title="Merged with GitRanks Contribute">
      <ul className="m-0 flex list-none flex-col divide-y rounded-xl border bg-card p-0 text-card-foreground">
        {rows.map((row) => (
          <li key={row.href}>
            <Link
              href={row.href as Route}
              prefetch={false}
              className="group flex items-center px-4 py-3 text-sm max-sm:min-h-11"
            >
              <span className="min-w-0 [overflow-wrap:anywhere]">
                <span className="font-semibold group-hover:underline">{row.repo}</span>{' '}
                <span className="font-mono text-muted-foreground tabular-nums">#{row.number}</span>
                <span className="text-muted-foreground">
                  {' · '}
                  <time dateTime={row.mergedAt}>{row.merged}</time>
                  {' · '}
                </span>
                {row.move}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </ProfileSection>
  );
}
