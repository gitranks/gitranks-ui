import type { Route } from 'next';

import { Link } from '@/components/shared/link/link';
import type { FindingsListItem } from '@/lib/findings/list.data';
import { FINDINGS_ABOUT, FINDINGS_NONE, FINDINGS_TITLE } from '@/lib/findings/texts';
import { legalDate } from '@/lib/legal';

const monthOf = ({ publicAt }: FindingsListItem) => publicAt.slice(0, 7);
const MONTH = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

function Item({ item: { path, title, description, publicAt } }: { item: FindingsListItem }) {
  return (
    <li className="flex flex-col gap-1">
      <Link href={path as Route} className="font-semibold">
        {title}
      </Link>
      <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">{description}</p>
      <time dateTime={publicAt} className="text-xs text-muted-foreground">
        {legalDate(publicAt.slice(0, 10))}
      </time>
    </li>
  );
}

function Items({ title, items }: { title: string; items: readonly FindingsListItem[] }) {
  if (items.length === 0) return null;
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="flex flex-col gap-6">
        {items.map((item) => (
          <Item key={item.path} item={item} />
        ))}
      </ul>
    </section>
  );
}

/** The index of the findings: the newest ones by the month they went public in, then the monthly reports. */
export function FindingsIndex({ items }: { items: readonly FindingsListItem[] }) {
  const findings = items.filter(({ kind }) => kind === 'finding');
  const months = [...new Set(findings.map(monthOf))];
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 pt-6 pb-16 wrap-anywhere md:pt-12">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold md:text-4xl">{FINDINGS_TITLE}</h1>
        <p className="max-w-prose leading-relaxed">{FINDINGS_ABOUT}</p>
      </header>
      {items.length === 0 ? <p className="text-muted-foreground">{FINDINGS_NONE}</p> : null}
      {months.map((month) => (
        <Items
          key={month}
          title={`Published in ${MONTH.format(new Date(`${month}-01`))}`}
          items={findings.filter((item) => monthOf(item) === month)}
        />
      ))}
      <Items title="Monthly reports" items={items.filter(({ kind }) => kind === 'report')} />
    </main>
  );
}
