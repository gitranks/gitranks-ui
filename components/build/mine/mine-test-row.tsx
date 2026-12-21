'use client';

import Link from 'next/link';

import { ACTIONS_CLASS, BUTTON_CLASS, ROW_CLASS, TEXT_CLASS, TITLE_CLASS } from './mine-row-parts';
import { Button } from '@/components/ui/button';
import { type MineTestRow, mineProjectHref } from '@/lib/build/mine';

/** A test that waits: the only rows with a main button. */
export function TestRow({ row }: { row: MineTestRow }) {
  return (
    <li data-build-mine-row="test" data-build={row.build}>
      <div className={ROW_CLASS}>
        <div className={TEXT_CLASS}>
          <Link href={mineProjectHref(row.project)} className={TITLE_CLASS}>
            {row.project.name}
          </Link>
          <span className="text-sm text-muted-foreground">{row.text}</span>
        </div>
        <div className={ACTIONS_CLASS}>
          <Button asChild className={BUTTON_CLASS}>
            <Link href={row.href}>{row.action}</Link>
          </Button>
        </div>
      </div>
    </li>
  );
}
